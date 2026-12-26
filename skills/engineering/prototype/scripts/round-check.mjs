#!/usr/bin/env node
// round-check.mjs: load each page of a prototype round in headless Chromium, at each width and color scheme,
// and write one summary line per load. Node 22+ and a Chromium; no packages (it speaks the DevTools protocol
// over Node's own WebSocket).
//
//   node round-check.mjs --out DIR --page URL [--page URL ...] [--scheme light[,dark]] [--width 1440[,390]]
//        [--wait SELECTOR] [--criteria SELECTOR] [--check JS ...] [--timeout S] [--jobs N] [--chromium PATH] [--full] [--plan]
//
// A load passes when the page answers below 400, the --wait selector shows up within --timeout, the page throws
// nothing, every --check expression is truthy, and the page and each frame that shows in the picture have painted
// within --timeout ("page not painted", "frame not painted: URL"). --criteria reads the text of every element it matches into
// the line. The defaults (light, 1440) are the mid-round scoped check; the full matrix is
// `--scheme light,dark --width 1440,390`. --full shoots the whole page, not only the first screen.
// --plan prints the loads as JSON and opens no browser.
// Painted means: the document has begun to load, its main thread answered two animation frames, and, when it holds
// text or an image, Chromium reports its first paint. It does not prove that what matters is drawn: content a
// script adds later needs a --wait or a --check. A frame that is hidden, has no size or lies outside the picture is
// not asked. Loads side by side share a process for frames of one site, so a frame whose script never yields can
// fail another load's frame too: --jobs 1 tells them apart. Chromium does not draw a frame of another process below
// the first screen, so when --full meets one it lays the page out again on a screen as tall as the page, where
// 100vh is that height too.
// Output: DIR/summary.txt (one line per load: PASS|FAIL, path, scheme, width, errors, screenshot, reasons,
// criteria) and a PNG per load in DIR. Every DevTools call of a load ends within --timeout plus 5 s, so a server
// that never answers or a page that never yields fails its load instead of hanging the run.
// A browser that dies fails every load left. The browser is closed and its profile removed on every exit,
// SIGHUP, SIGINT and SIGTERM included, also while Chromium starts. Chromium runs in a process group of its own, and
// the profile is removed once that group is gone, so no helper that outlived the browser writes it again. A run
// killed outright (SIGKILL) leaves its profile, but its Chromium dies with it. Under a $TMPDIR too deep for
// Chromium's socket path the profile goes under /tmp and is Chromium's $TMPDIR, removed with it. Exit 0 when every
// load passes, 1 when one fails or the run broke, 2 on bad arguments, 3 when no Chromium runs, 129, 130 or 143 when
// stopped by SIGHUP, SIGINT or SIGTERM.

import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const USAGE =
  "usage: round-check.mjs --out DIR --page URL [--page URL ...] [--scheme light,dark] [--width 1440,390] " +
  "[--wait SELECTOR] [--criteria SELECTOR] [--check JS ...] [--timeout S] [--jobs N] [--chromium PATH] [--full] [--plan]";

const SCHEMES = new Set(["light", "dark"]);

function fail(message) {
  process.stderr.write(`round-check: ${message}\n${USAGE}\n`);
  process.exit(2);
}

function noChromium(message) {
  process.stderr.write(`round-check: ${message}\n`);
  process.exit(3);
}

/** The options from argv. A page is a whole URL, normalized as URL does it (a space or a quote is
 * percent-encoded); every `=` and `&` of its query is kept. */
function parseArgs(argv) {
  const o = { pages: [], schemes: ["light"], widths: [1440], wait: "body", criteria: null, checks: [], timeout: 30, jobs: 4, chromium: null, out: null, full: false, plan: false };
  const lists = (v) => v.split(",").map((s) => s.trim()).filter((s) => s !== "");

  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    if (flag === "--plan" || flag === "--full") {
      o[flag.slice(2)] = true;
      continue;
    }
    const value = argv[i + 1];
    if (value === undefined) fail(`${flag} takes a value`);
    i += 1;
    if (flag === "--page") {
      let url;
      try {
        url = new URL(value);
      } catch {
        fail(`--page takes a full URL (scheme and host included), not ${JSON.stringify(value)}`);
      }
      o.pages.push(url.href);
    } else if (flag === "--scheme") {
      o.schemes = lists(value);
      for (const s of o.schemes) if (!SCHEMES.has(s)) fail(`--scheme is light, dark or both, not ${s}`);
    } else if (flag === "--width") {
      o.widths = lists(value).map(Number);
      for (const w of o.widths) if (!Number.isInteger(w) || w < 200) fail(`--width takes pixel widths such as 1440,390, not ${value}`);
    } else if (flag === "--wait") o.wait = value;
    else if (flag === "--criteria") o.criteria = value;
    else if (flag === "--check") o.checks.push(value);
    else if (flag === "--timeout") o.timeout = Number(value);
    else if (flag === "--jobs") o.jobs = Math.max(1, Number(value) || 1);
    else if (flag === "--chromium") o.chromium = value;
    else if (flag === "--out") o.out = value;
    else fail(`unknown argument ${flag}`);
  }
  if (o.pages.length === 0) fail("give at least one --page");
  if (o.out === null && !o.plan) fail("--out DIR is required (keep it in the scratchpad: screenshots may show client data)");
  if (!(o.timeout > 0)) fail("--timeout takes seconds");
  return o;
}

/** Every load: each page at each scheme and width, in that order. */
function plan(o) {
  return o.pages.flatMap((url) => o.schemes.flatMap((scheme) => o.widths.map((width) => ({ url, scheme, width }))));
}

const runs = (bin) => spawnSync(bin, ["--version"], { stdio: "ignore", timeout: 20_000 }).status === 0;

/** The Chromium to run: --chromium, else $CHROMIUM (either must run), else the first known one that runs. */
function findChromium(given) {
  for (const [name, from] of [[given, "--chromium"], [process.env.CHROMIUM, "$CHROMIUM"]]) {
    if (!name) continue;
    if (runs(name)) return name;
    noChromium(`${from} ${name} does not run (\`${name} --version\` failed)`);
  }
  const names = ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
  return names.find(runs) ?? null;
}

/** The longest Unix socket path: sun_path holds 108 bytes on Linux (104 on macOS), the closing NUL included. */
const SOCKET_PATH_MAX = process.platform === "linux" ? 107 : 103;

/** Chromium's singleton socket under `dir` as its $TMPDIR: dir/org.chromium.Chromium.XXXXXX/SingletonSocket. */
const socketFits = (dir) => Buffer.byteLength(join(dir, "org.chromium.Chromium.XXXXXX", "SingletonSocket")) <= SOCKET_PATH_MAX;

/** Run as `sh -c WATCHDOG chromium ARGS...` in a process group of its own: Chromium, beside a watchdog that kills
 * the group once round-check's end of fd 3 closes, so a run killed outright (SIGKILL) takes its Chromium with it. */
const WATCHDOG = '(read _ <&3; kill -s KILL 0) 2>/dev/null & exec 3<&-; exec "$0" "$@"';

/** A headless Chromium, started at once, and its DevTools connection once `ready` resolves. `close` works from
 * the start, so a stop while Chromium starts leaves no browser and no profile either. */
function launch(bin) {
  const short = !socketFits(tmpdir());
  const profile = mkdtempSync(join(short ? "/tmp" : tmpdir(), "round-check-"));
  const env = short ? { ...process.env, TMPDIR: profile } : process.env;
  const args = ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--no-sandbox", "--hide-scrollbars", "--mute-audio", "about:blank"];
  const proc = spawn("/bin/sh", ["-c", WATCHDOG, bin, ...args], { stdio: ["ignore", "ignore", "pipe", "pipe"], env, detached: true });
  proc.stdio[3].on("error", () => {}).unref();
  const exited = new Promise((resolve) => proc.once("exit", resolve));
  let ws = null;
  let open = false;
  let next = 0;
  let dead = null;
  const waiting = new Map();
  const listeners = new Set();
  const die = (why) => {
    dead ??= new Error(why);
    for (const { reject } of waiting.values()) reject(dead);
    waiting.clear();
  };
  proc.on("exit", (code, signal) => die(`Chromium exited (${signal ?? code})`));
  const send = (method, params = {}, sessionId = undefined) =>
    new Promise((resolve, reject) => {
      if (dead) return reject(dead);
      next += 1;
      waiting.set(next, { resolve, reject, sessionId });
      ws.send(JSON.stringify({ id: next, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  /** Send `signal` to Chromium's process group: the browser and every helper it forked. */
  const signalGroup = (signal) => {
    try {
      process.kill(-proc.pid, signal);
    } catch {}
  };
  /** Whether the group is empty by `deadline` (ms since the epoch). */
  const groupGone = async (deadline) => {
    for (;;) {
      try {
        process.kill(-proc.pid, 0);
      } catch (e) {
        if (e.code === "ESRCH") return true;
      }
      if (Date.now() >= deadline) return false;
      await sleep(20);
    }
  };
  let closing = null;
  /** Close Chromium and remove its profile. The profile goes only once the whole group is gone: a helper left
   * alive recreates it on its way out. */
  const close = () =>
    (closing ??= (async () => {
      if (open && !dead) await within(send("Browser.close"), Date.now() + 5000, "Browser.close in 5 s").catch(() => {});
      else if (!dead) signalGroup("SIGTERM");
      await within(exited, Date.now() + 5000, "Chromium's exit in 5 s").catch(() => {});
      signalGroup("SIGKILL");
      await exited;
      await groupGone(Date.now() + 5000);
      rmSync(profile, { recursive: true, force: true });
    })());
  const ready = (async () => {
    const endpoint = await new Promise((resolve, reject) => {
      let seen = "";
      const timer = setTimeout(() => reject(new Error(`Chromium did not start in 20 s: ${seen.slice(-400)}`)), 20_000);
      proc.stderr.on("data", (chunk) => {
        seen += chunk;
        const m = /DevTools listening on (ws:\/\/\S+)/.exec(seen);
        if (m) {
          clearTimeout(timer);
          resolve(m[1]);
        }
      });
      proc.on("exit", (code) => {
        clearTimeout(timer);
        reject(new Error(`Chromium exited (${code}): ${seen.slice(-400)}`));
      });
    });
    ws = new WebSocket(endpoint);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = () => reject(new Error(`no DevTools connection at ${endpoint}`));
    });
    open = true;
    ws.onclose = () => die("Chromium exited (its DevTools connection closed)");
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id !== undefined && waiting.has(msg.id)) {
        const { resolve, reject } = waiting.get(msg.id);
        waiting.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message}${msg.error.data ? `: ${msg.error.data}` : ""}`));
        else resolve(msg.result);
      } else if (msg.method) {
        // Chromium never answers what was asked of a session that has gone.
        if (msg.method === "Target.detachedFromTarget") {
          for (const [id, call] of waiting) {
            if (call.sessionId !== msg.params.sessionId) continue;
            waiting.delete(id);
            call.reject(new Error("its frame went away"));
          }
        }
        for (const l of listeners) l(msg);
      }
    };
  })().catch(async (e) => {
    await close();
    throw e;
  });
  return { ready, send, listeners, close, isDead: () => dead !== null };
}

/** `promise`, or a rejection naming `what` once `deadline` (ms since the epoch) passes. */
function within(promise, deadline, what) {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer to ${what}`)), Math.max(0, deadline - Date.now()));
  });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function evaluate(send, session, expression) {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }, session);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.split("\n")[0] ?? r.exceptionDetails.text);
  return r.result.value;
}

/** Asked of a document that shows: resolves once it has painted. Chromium reports no first paint for a document
 * with nothing to draw, so one that is loaded and holds no text or image in view needs only the animation frames. */
const PAINTED = `new Promise((resolve) => {
  const inView = (r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const draws = () => {
    for (const i of document.images) if (i.naturalWidth > 0 && seen(i) && inView(i.getBoundingClientRect())) return true;
    if (!document.body) return false;
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (texts.nextNode()) {
      const t = texts.currentNode;
      if (t.data.trim() === "" || !seen(t.parentElement)) continue;
      range.selectNodeContents(t);
      if (inView(range.getBoundingClientRect())) return true;
    }
    return false;
  };
  const look = () => {
    if (performance.getEntriesByType("paint").length > 0 || (document.readyState !== "loading" && !draws())) resolve(true);
    else setTimeout(look, 50);
  };
  requestAnimationFrame(() => requestAnimationFrame(look));
})`;

/** Called on a frame's element, in the document that holds it. `place` is "seen" when some of it shows on the
 * screen, "past" when it starts beyond the screen in a page that scrolls there, else "hidden". `cut` is whether
 * some of it may lie off the screen. `src` is the address it was given, if any. */
const FRAME_PLACE = `function () {
  const given = this.src || this.data || "";
  const src = this.hasAttribute("srcdoc") ? "about:srcdoc" : /^(about:blank|javascript:)/i.test(given) ? "" : given;
  const r = this.getBoundingClientRect();
  if (r.width === 0 || r.height === 0 || !this.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return { place: "hidden", cut: false, src };
  const page = document.scrollingElement ?? document.documentElement;
  const past = (r.top >= innerHeight && r.top + scrollY < page.scrollHeight) || (r.left >= innerWidth && r.left + scrollX < page.scrollWidth);
  return new Promise((resolve) => {
    new IntersectionObserver(([e], observer) => {
      observer.disconnect();
      const seen = e.intersectionRect.width > 0 && e.intersectionRect.height > 0;
      resolve({ place: seen ? "seen" : past ? "past" : "hidden", cut: !seen || r.bottom > innerHeight || r.right > innerWidth, src });
    }).observe(this);
  });
}`;

/** The node of frame `id` in a DevTools frame tree. */
const inTree = (tree, id) => (tree.frame.id === id ? tree : (tree.childFrames ?? []).map((t) => inTree(t, id)).find(Boolean));

/** What of the page has not painted by `until` (ms since the epoch), as reasons, and whether --full must lay it out
 * taller (`cut`). `frames` maps the session of each frame that runs in a process of its own to {parent, frameId}. */
async function unpainted(browser, sessionId, frames, full, until) {
  let cut = false;
  const reasons = new Set();
  const send = (method, params, session) => within(browser.send(method, params, session), until, method);
  /** `ask`, again until it answers or `until` passes: a frame that navigates or changes process drops its calls. */
  const settle = async (ask) => {
    for (;;) {
      try {
        const answer = await ask();
        if (answer !== undefined) return answer;
      } catch (e) {
        if (browser.isDead()) throw e;
      }
      if (Date.now() >= until) return undefined;
      await sleep(50);
    }
  };
  const treeOf = async (session) => (await send("Page.getFrameTree", {}, session)).frameTree;
  const documentPainted = async (session, frameId) => {
    const { executionContextId } = await send("Page.createIsolatedWorld", { frameId, worldName: "round-check" }, session);
    const r = await send("Runtime.evaluate", { expression: PAINTED, contextId: executionContextId, returnByValue: true, awaitPromise: true }, session);
    return r.exceptionDetails ? undefined : true;
  };
  const placeOf = async (session, frameId) => {
    const { backendNodeId } = await send("DOM.getFrameOwner", { frameId }, session);
    const { object } = await send("DOM.resolveNode", { backendNodeId }, session);
    const r = await send("Runtime.callFunctionOn", { functionDeclaration: FRAME_PLACE, objectId: object.objectId, returnByValue: true, awaitPromise: true }, session);
    return r.exceptionDetails ? undefined : r.result.value;
  };
  /** Every frame directly inside the document `frameId` of `session`. */
  const childrenOf = async (session, frameId) => {
    const local = (inTree(await treeOf(session), frameId)?.childFrames ?? []).map((t) => t.frame.id);
    const own = [...frames.values()].filter((f) => f.parent === session && (f.parentFrameId ?? frameId) === frameId).map((f) => f.frameId);
    return [...new Set([...local, ...own])].map((id) => ({ id, holder: session, inside: frameId }));
  };
  /** Where the frame's document lives now: a frame that changes process moves between its holder and a session. */
  const homeOf = async (child) => {
    const own = [...frames].find(([, f]) => f.frameId === child.id)?.[0];
    const frame = inTree(await treeOf(own ?? child.holder), child.id)?.frame;
    return frame && { session: own ?? child.holder, remote: own !== undefined, url: frame.url };
  };
  const visitFrame = async (child) => {
    let src = "";
    const gone = {};
    const home = await settle(async () => {
      let where;
      try {
        where = await placeOf(child.holder, child.id);
      } catch (e) {
        if ((await childrenOf(child.holder, child.inside)).some((c) => c.id === child.id)) throw e;
        return gone;
      }
      if (where === undefined) return undefined;
      src = where.src;
      if (where.place === "hidden" && !where.cut) return gone;
      if (where.place !== "seen" && !full) return gone;
      const at = await homeOf(child);
      if (at === undefined) return undefined;
      const waits = src !== "" && (at.url === "" || at.url === "about:blank");
      if (full && where.cut && (at.remote || waits)) {
        cut = true;
        if (where.place === "past") return { past: true };
      }
      if (where.place !== "seen") return gone;
      return waits ? undefined : at;
    });
    if (home === gone) return;
    const name = src === "" ? "" : `: ${src.slice(0, 200)}`;
    if (home === undefined) reasons.add(`frame not painted${name}`);
    else if (home.past) reasons.add(`frame not painted${name} (--full can't bring it on screen)`);
    else await visit(async () => (await homeOf(child))?.session, child.id, `frame not painted${name}`);
  };
  const visit = async (sessionOf, frameId, reason) => {
    const session = await settle(async () => {
      const s = await sessionOf();
      return s !== undefined && (await documentPainted(s, frameId)) ? s : undefined;
    });
    if (session === undefined) return void reasons.add(reason);
    const children = await settle(() => childrenOf(session, frameId));
    if (children === undefined) return void reasons.add(reason);
    await Promise.all(children.map(visitFrame));
  };
  const top = await settle(async () => (await treeOf(sessionId)).frame.id);
  if (top === undefined) return { reasons: ["page not painted"], cut };
  await visit(async () => sessionId, top, "page not painted");
  return { reasons: [...reasons], cut };
}

function slug(load, index) {
  const u = new URL(load.url);
  const name = `${u.pathname}${u.search}`.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "root";
  return `${String(index + 1).padStart(2, "0")}-${name}-${load.scheme}-${load.width}.png`;
}

/** One load in a fresh window: its line's fields. The waits for the page end at the load's deadline; every call to
 * the browser ends 5 s after it at the latest, so a load that reached its deadline still reads its page. */
async function check(browser, o, load, shot) {
  const deadline = Date.now() + o.timeout * 1000;
  const send = (method, params, session) => within(browser.send(method, params, session), deadline + 5000, `${method} in ${o.timeout} + 5 s`);
  const { listeners } = browser;
  const result = { path: "?", errors: [], reasons: [], criteria: null, shot };
  let targetId;
  let sessionId;
  try {
    // A window of its own: of the tabs in one window only the front one paints, and loads run side by side.
    ({ targetId } = await send("Target.createTarget", { url: "about:blank", newWindow: true }));
    ({ sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }));
  } catch (e) {
    result.reasons.push(`error: ${e.message}`);
    if (targetId !== undefined) await within(browser.send("Target.closeTarget", { targetId }), Date.now() + 5000, "Target.closeTarget in 5 s").catch(() => {});
    return result;
  }
  const errors = result.errors;
  let loaded = false;
  const frames = new Map();
  const attachFrames = (session) => browser.send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: false, flatten: true }, session);
  const listen = (msg) => {
    if (msg.method === "Target.attachedToTarget" && (msg.sessionId === sessionId || frames.has(msg.sessionId)) && msg.params.targetInfo.type === "iframe") {
      const { targetId: frameId, parentFrameId } = msg.params.targetInfo;
      frames.set(msg.params.sessionId, { parent: msg.sessionId, frameId, parentFrameId });
      attachFrames(msg.params.sessionId).catch(() => {}); // the frame may be gone already
    }
    if (msg.method === "Target.detachedFromTarget") frames.delete(msg.params.sessionId);
    if (msg.sessionId !== sessionId) return;
    if (msg.method === "Runtime.exceptionThrown") errors.push(msg.params.exceptionDetails.exception?.description?.split("\n")[0] ?? msg.params.exceptionDetails.text);
    if (msg.method === "Page.loadEventFired") loaded = true;
  };
  listeners.add(listen);
  try {
    await send("Page.enable", {}, sessionId);
    await send("Runtime.enable", {}, sessionId);
    await within(attachFrames(sessionId), deadline + 5000, "Target.setAutoAttach");
    const screen = (height) => send("Emulation.setDeviceMetricsOverride", { width: load.width, height, deviceScaleFactor: 1, mobile: load.width < 600 }, sessionId);
    await screen(load.width < 600 ? 844 : 900);
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: load.scheme }] }, sessionId);
    const nav = await send("Page.navigate", { url: load.url }, sessionId);
    if (nav.errorText) {
      result.reasons.push(`not loaded: ${nav.errorText}`);
      return result;
    }
    while (!loaded && Date.now() < deadline) await sleep(100);
    if (!loaded) result.reasons.push("no load event");
    result.path = await evaluate(send, sessionId, "location.pathname + location.search");
    const status = await evaluate(send, sessionId, "performance.getEntriesByType('navigation')[0]?.responseStatus ?? 0");
    if (status >= 400) result.reasons.push(`HTTP ${status}`);
    const sel = JSON.stringify(o.wait);
    let found = false;
    while (Date.now() < deadline && !(found = await evaluate(send, sessionId, `!!document.querySelector(${sel})`))) await sleep(100);
    if (!found) result.reasons.push(`${o.wait} not found in ${o.timeout} s`);
    if (o.criteria !== null) result.criteria = await evaluate(send, sessionId, `Array.from(document.querySelectorAll(${JSON.stringify(o.criteria)}), (e) => e.textContent.trim().replace(/\\s+/g, " ")).join(" | ")`);
    for (const js of o.checks) {
      try {
        if (!(await evaluate(send, sessionId, js))) result.reasons.push(`check false: ${js}`);
      } catch (e) {
        result.reasons.push(`check threw: ${js}: ${e.message}`);
      }
    }
    // A page that used up its time on --wait or a --check still gets a second to say it has painted.
    const until = () => Math.max(deadline, Date.now() + 1000);
    let paint = await unpainted(browser, sessionId, frames, o.full, until());
    if (paint.cut) {
      await screen(Math.ceil((await send("Page.getLayoutMetrics", {}, sessionId)).cssContentSize.height));
      paint = await unpainted(browser, sessionId, frames, o.full, until());
    }
    result.reasons.push(...paint.reasons);
    const area = o.full ? { captureBeyondViewport: true, clip: { ...(await send("Page.getLayoutMetrics", {}, sessionId)).cssContentSize, scale: 1 } } : {};
    const { data } = await send("Page.captureScreenshot", { format: "png", ...area }, sessionId);
    writeFileSync(shot, Buffer.from(data, "base64"));
  } catch (e) {
    result.reasons.push(`error: ${e.message}`);
  } finally {
    listeners.delete(listen);
    await within(browser.send("Target.closeTarget", { targetId }), Date.now() + 5000, "Target.closeTarget in 5 s").catch(() => {});
  }
  return result;
}

function line(load, r) {
  const reasons = [...r.reasons, ...r.errors.map((e) => `page error: ${e}`)];
  const fields = [reasons.length === 0 ? "PASS" : "FAIL", r.path, load.scheme, load.width, `errors=${r.errors.length}`, `shot=${r.shot}`];
  if (reasons.length > 0) fields.push(`why=${JSON.stringify(reasons.join("; "))}`);
  if (r.criteria !== null) fields.push(`criteria=${JSON.stringify(r.criteria)}`);
  return fields.join(" ");
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  const loads = plan(o);
  if (o.plan) {
    process.stdout.write(`${JSON.stringify(loads, null, 2)}\n`);
    return 0;
  }
  const bin = findChromium(o.chromium);
  if (bin === null) noChromium("no Chromium found: pass --chromium PATH or set $CHROMIUM");
  mkdirSync(o.out, { recursive: true });
  let browser = null;
  // After a hangup every write to the closed terminal fails (EIO); unhandled, that ends the run before it closes
  // Chromium.
  for (const stream of [process.stdout, process.stderr]) stream.on("error", () => {});
  for (const [signal, code] of [["SIGHUP", 129], ["SIGINT", 130], ["SIGTERM", 143]]) {
    process.on(signal, () => {
      process.stderr.write(`round-check: stopped by ${signal}; closing Chromium\n`);
      (browser?.close() ?? Promise.resolve()).finally(() => process.exit(code));
    });
  }
  browser = launch(bin);
  await browser.ready;
  const lines = new Array(loads.length);
  try {
    let at = 0;
    const worker = async () => {
      while (at < loads.length) {
        const i = at;
        at += 1;
        const r = await check(browser, o, loads[i], join(o.out, slug(loads[i], i)));
        lines[i] = line(loads[i], r);
        process.stdout.write(`${lines[i]}\n`);
      }
    };
    await Promise.all(Array.from({ length: Math.min(o.jobs, loads.length) }, worker));
  } finally {
    await browser.close();
  }
  const summary = join(o.out, "summary.txt");
  writeFileSync(summary, `${lines.join("\n")}\n`);
  const failed = lines.filter((l) => l.startsWith("FAIL")).length;
  process.stdout.write(`${loads.length - failed}/${loads.length} loads pass; summary: ${summary}\n`);
  return failed === 0 ? 0 : 1;
}

// A run whose event loop drains before main settles (a promise nothing will settle) fails, never passes.
process.exitCode = 1;
main().then(
  (code) => process.exit(code),
  (e) => {
    process.stderr.write(`round-check: ${e.message}\n`);
    process.exit(1);
  },
);
