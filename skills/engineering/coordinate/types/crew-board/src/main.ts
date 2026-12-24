/** Puts the crew board on screen and keeps it current: data.json every 15 seconds while the page is looked at. */

import { type Feed, feedStep } from "../../../../designer/page-kit/feed.ts";
import { byId, esc, rich } from "../../../../designer/page-kit/html.ts";
import type { Stamp } from "../../../../designer/page-kit/reading.ts";
import { type Ask, type Board, type Lane, type Note, type Page, type Standing, type Task, ago, charted, listed, marksOf, ordered, parseBoard, placeOf, reachOf, standingOf } from "./board.ts";

type Content = { readonly title: string; readonly lede?: string; readonly page?: Stamp };

// SAFETY: fleet page checked the content against this type's schema before it filled the shell.
const content = JSON.parse(byId("content").textContent ?? "") as Content;
const EVERY_MS = 15_000;
const NOT_TOLD = "not told";

let feed: Feed = { tag: "Waiting" };
let board: Board | undefined;

/** The board's marks, about 24 units wide around 0,0, drawn in currentColor. */
const MARKS = {
  dot: '<circle r="8" fill="currentColor"/>',
  question: '<circle r="13" fill="currentColor"/><path d="M-4.5-3.5a4.5 4.5 0 1 1 6.6 4Q0 1.7 0 4" fill="none" stroke="var(--paper)" stroke-width="2.6" stroke-linecap="round"/><circle cy="8" r="1.7" fill="var(--paper)"/>',
  clock: '<circle r="11" fill="var(--paper)" stroke="currentColor" stroke-width="1.7"/><path d="M0-6V0L5 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  sheet: '<path d="M-10-13H5l6 6V13H-10Z" fill="var(--paper)" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M-5-3H6M-5 2H6M-5 7H2" stroke="currentColor" stroke-width="1.5"/>',
  check: '<circle r="12" fill="var(--paper)" stroke="currentColor" stroke-width="1.7"/><path d="M-5.5 0.5-1.5 4.5 6-4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  stop: '<rect x="-7" y="-7" width="14" height="14" fill="var(--paper)" stroke="currentColor" stroke-width="2"/>',
} as const;
type Mark = keyof typeof MARKS;

const glyph = (name: Mark, size: number): string => `<svg width="${size}" height="${size}" viewBox="-16 -16 32 32" aria-hidden="true">${MARKS[name]}</svg>`;
const day = (at: number): string => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
const capital = (line: string): string => line.charAt(0).toUpperCase() + line.slice(1);
const since = (at: number | undefined): string => (at === undefined ? NOT_TOLD : `<time data-at="${at}">${ago(at, Date.now())}</time>`);

/** What stands at the end of a lane's line. */
const ENDS: Readonly<Record<Standing, Mark>> = { waiting: "dot", working: "dot", queued: "clock", landed: "check", ended: "stop" };

const lanes = (all: readonly Lane[], asks: readonly Ask[], pages: readonly Page[], now: number): string => {
  const reach = reachOf(all, now);
  const x = (at: number): string => (placeOf(at, now, reach) * 100).toFixed(2);
  const marks = marksOf(reach).map(({ past, says }) => ({ left: x(now - past), says }));
  byId("axis").innerHTML = `<div>${marks.map(({ left, says }) => `<span${Number(left) < 5 ? ' class="edge"' : ""} style="left:${left}%">${says}</span>`).join("")}<span style="left:100%">now</span></div>`;
  return ordered(all, asks)
    .map((lane) => {
      const standing = standingOf(lane, asks);
      const end = x(lane.ended ?? now);
      const old = lane.since !== undefined && now - lane.since > reach;
      const run = lane.since === undefined ? "" : `<i class="run${old ? " cut" : ""}" style="left:${x(lane.since)}%;right:${100 - Number(end)}%"></i>`;
      const asked = asks.filter((ask) => ask.lane === lane.lane && ask.at !== undefined);
      const made = pages.filter((page) => page.lane === lane.lane && page.at !== undefined && page.url !== undefined);
      const says = lane.ended === undefined ? `${lane.life ?? NOT_TOLD}${lane.machine ? `, on ${lane.machine}` : ""}${lane.since === undefined ? `, start ${NOT_TOLD}` : ""}` : `${standing === "landed" ? "Landed" : "Ended"} ${since(lane.ended)}`;
      return `<li class="lane" data-standing="${standing}"><div class="who"><b>${esc(lane.lane)}</b><p class="about" title="${esc(lane.about ?? "")}">${esc(lane.about ?? NOT_TOLD)}</p><p>${lane.ended === undefined ? esc(says) : says}</p>${lane.next && lane.ended === undefined ? `<p>Next: ${rich(lane.next)}</p>` : ""}</div><div class="track">${marks.map(({ left }) => `<i class="day" style="left:${left}%"></i>`).join("")}${run}${made
        .map((page) => `<a class="at" style="left:${x(page.at ?? now)}%" href="${esc(page.url ?? "")}" title="${esc(page.title)}" aria-label="Page: ${esc(page.title)}">${glyph("sheet", 20)}</a>`)
        .join("")}${asked.map((ask) => `<span class="at ask-mark" style="left:${x(ask.at ?? now)}%" title="${esc(ask.title)}">${glyph("question", 22)}</span>`).join("")}<span class="at end" style="--end:${end}%">${glyph(ENDS[standing], 22)}</span></div></li>`;
    })
    .join("");
};

/** The lanes that left the chart, each on one line. */
const earlierLanes = (all: readonly Lane[]): string =>
  all.length === 0
    ? ""
    : `<details data-key="earlier"><summary>${all.length} ${all.length === 1 ? "lane" : "lanes"} ended over a day ago</summary><ul>${ordered(all, [])
        .map((lane) => `<li><b>${esc(lane.lane)}</b><span>${esc(lane.about ?? NOT_TOLD)}</span><span>${lane.landed === true ? "Landed" : "Ended"} ${since(lane.ended)}</span></li>`)
        .join("")}</ul></details>`;

const none = (list: readonly unknown[] | undefined, empty: string): string => `<li class="none">${list === undefined ? `${capital(NOT_TOLD)} by fleet.` : empty}</li>`;

const askItem = (ask: Ask): string => `<li><b>${esc(ask.title)}</b><p>${ask.lane ? `${esc(ask.lane)}, ` : ""}${since(ask.at)}</p>${ask.holds ? `<p>Holds: ${rich(ask.holds)}</p>` : ""}</li>`;

const taskItem = (task: Task): string => {
  const facts = [task.id, task.area === undefined ? [] : `area ${task.area}`, task.change === undefined ? [] : `change ${task.change.slice(0, 8)}`].flat();
  return `<li><div><b>${esc(capital(task.state))}</b>${task.lane ? `<p class="by">by ${esc(task.lane)}</p>` : ""}<p>${since(task.since)}</p></div><div><b>${esc(task.title)}</b><p>${esc(facts.join(", "))}</p>${task.on.length > 0 ? `<p>Waits on ${esc(task.on.join(", "))}</p>` : ""}${task.why ? `<p>${rich(capital(task.why))}</p>` : ""}</div></li>`;
};

const closedTasks = (all: readonly Task[]): string =>
  all.length === 0 ? "" : `<details data-key="closed tasks"><summary>${all.length} ${all.length === 1 ? "task" : "tasks"} closed in the last day</summary><ol class="tasks">${all.map(taskItem).join("")}</ol></details>`;

const pageItem = (page: Page): string => {
  const name = page.url ? `<a href="${esc(page.url)}">${esc(page.title)}</a>` : `<b>${esc(page.title)}</b>`;
  const stays = page.life === "expiring" && page.until !== undefined ? `, removed on ${day(page.until)}` : "";
  return `<li>${name}<p>${[page.type, page.lane].filter((one) => one !== undefined).map(esc).join(", ")}, ${since(page.at)}${stays}</p></li>`;
};

const folded = (title: string, notes: readonly Note[] | undefined): string =>
  notes === undefined || notes.length === 0 ? "" : `<details data-key="${title}"><summary>${title} (${notes.length})</summary><ul>${notes.map((note) => `<li><b>${esc(note.name)}</b> ${rich(note.text)}</li>`).join("")}</ul></details>`;

const drawBoard = ({ objective, captain, machines, ...now }: Board): void => {
  const [asks, pages] = [now.asks ?? [], now.pages ?? []];
  byId("lede").innerHTML = rich(capital(objective ?? content.lede ?? ""));
  byId("asks").innerHTML = asks.length > 0 ? asks.toSorted((a, b) => (a.at ?? 0) - (b.at ?? 0)).map(askItem).join("") : none(now.asks, "Nothing.");
  const { drawn, earlier } = charted(now.lanes ?? [], Date.now());
  // A section the reader opened stays open when the news is drawn again.
  const opened = [...document.querySelectorAll<HTMLElement>("details[open]")].map((one) => one.dataset["key"]);
  if (drawn.length === 0) byId("axis").innerHTML = "";
  byId("lanes").innerHTML = drawn.length > 0 ? lanes(drawn, asks, pages, Date.now()) : none(now.lanes, earlier.length > 0 ? "No lane is open." : "No lane has joined yet.");
  byId("earlier").innerHTML = earlierLanes(earlier);
  const { open, closed } = listed(now.tasks ?? []);
  byId("tasks").innerHTML = open.length > 0 ? open.map(taskItem).join("") : none(now.tasks, closed.length > 0 ? "No task is open." : "None yet.");
  byId("closed").innerHTML = closedTasks(closed);
  byId("pages").innerHTML = pages.length > 0 ? pages.toSorted((a, b) => (b.at ?? 0) - (a.at ?? 0)).map(pageItem).join("") : none(now.pages, "None yet.");
  const machine = machines?.map(({ name, link, lastHeard }): Note => ({ name, text: `${link ?? NOT_TOLD}${lastHeard === undefined ? "" : `, heard ${ago(lastHeard, Date.now())}`}`, at: lastHeard }));
  byId("ground").innerHTML = `${captain ? `<p>Captain: ${esc(captain)}</p>` : ""}${folded("Rulings in force", now.rulings)}${folded("Crew docs", now.docs)}${folded("Machines", machine)}`;
  for (const one of document.querySelectorAll<HTMLDetailsElement>("details")) one.open = opened.includes(one.dataset["key"]);
};

const drawFeed = (): void => {
  const heard = byId("heard");
  document.body.dataset["feed"] = feed.tag;
  const says = {
    Waiting: () => "Waiting for fleet's first word.",
    Fresh: () => "Live from fleet.",
    Silent: (at: number) => `No word from fleet for ${ago(at, Date.now()).replace(" ago", "")}. This is what it last said.`,
  };
  const line = feed.tag === "Silent" ? says.Silent(feed.since) : says[feed.tag]();
  if (heard.textContent !== line) heard.textContent = line;
  for (const time of document.querySelectorAll<HTMLElement>("time[data-at]")) time.textContent = ago(Number(time.dataset["at"]), Date.now());
};

/** One read. An answer that is late, broken or older than what is on screen changes nothing but the clock. */
const read = async (url: string): Promise<void> => {
  const next = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) })
    .then(async (response) => (response.ok ? parseBoard(await response.json()) : undefined))
    .catch(() => undefined);
  if (next !== undefined && next.fedAt > (board?.fedAt ?? 0)) {
    board = next;
    drawBoard(next);
  }
  feed = next === undefined ? feedStep(feed, { tag: "Tick", now: Date.now() }) : feedStep(feed, { tag: "Read", fedAt: board?.fedAt ?? next.fedAt, now: Date.now() });
  drawFeed();
};

document.title = content.title;
byId("title").textContent = content.title;
byId("lede").innerHTML = rich(content.lede ?? "");
byId("key").innerHTML = `<span>${glyph("dot", 20)}at work</span><span class="ask-mark">${glyph("question", 20)}a question for you</span><span>${glyph("clock", 20)}not started</span><span>${glyph("sheet", 18)}a page</span><span>${glyph("check", 20)}landed</span><span>${glyph("stop", 20)}ended</span>`;
drawFeed();

const { page } = content;
if (page?.kind === "live") {
  const look = (): void => {
    if (!document.hidden) void read(page.data);
  };
  look();
  setInterval(look, EVERY_MS);
  document.addEventListener("visibilitychange", look);
}
