#!/usr/bin/env node
// node check-page.mjs PAGE.html (Node 22+): one line per problem and exit 1, or "ok" and exit 0; exit 2 on bad
// arguments or an unreadable file.
import { readFileSync } from "node:fs";

const CAPS = { title: 12, ask: 25, question: 8, pick: 10, why: 20, risk: 14, changed: 20, caption: 25 };
const ONE_SENTENCE = new Set(["ask", "why"]);
const PLACEHOLDERS = ["SLUG", "YYYY-MM-DD", "seam-NAME"];

const text = (html) => String(html).replace(/<[^>]+>/g, " ");
const words = (html) => text(html).split(/\s+/).filter(Boolean).length;
const sentences = (html) => (text(html).trim().match(/[.!?](?=\s|$)/g) || []).length;
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const blocks = (html, cls, end) =>
  html.split(new RegExp(`class="${cls}"`)).slice(1).map((s) => (end && s.includes(end) ? s.slice(0, s.indexOf(end)) : s));

export function check(source) {
  const out = [];
  if (source.includes("Delete this comment in the copy")) out.push("the shell's head comment is still there: delete it");
  const html = source.replace(/<!--[\s\S]*?-->/g, "");
  if (/<script[^>]*\ssrc=/i.test(html) || /<link[^>]*rel="?stylesheet/i.test(html)) out.push("the page loads a file: inline it, the page loads no library");

  const json = html.match(/<script type="application\/json" id="page">([\s\S]*?)<\/script>/)?.[1];
  if (json === undefined) return [...out, 'no <script type="application/json" id="page">: the first screen comes from it'];
  let page;
  try { page = JSON.parse(json); } catch (e) { return [...out, `#page is not JSON: ${e.message}`]; }
  for (const p of PLACEHOLDERS) if (json.includes(p)) out.push(`#page still holds the placeholder ${p}`);

  const cap = (where, key, value) => {
    if (typeof value !== "string" || !value.trim()) return out.push(`${where}: missing`);
    const n = words(value), s = sentences(value);
    if (n > CAPS[key]) out.push(`${where}: ${n} words, cap ${CAPS[key]}`);
    if (ONE_SENTENCE.has(key) && s > 1) out.push(`${where}: ${s} sentences, cap 1`);
  };
  cap("title", "title", page.title);
  cap("ask", "ask", page.ask);
  (page.changed || []).forEach((c, i) => cap(`changed ${i + 1}`, "changed", c));
  const ids = new Set([...html.replace(json, "").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  (page.seams || []).forEach((s, i) => {
    const where = `seam ${i + 1} (${s.id || "no id"})`;
    for (const k of ["question", "pick", "why", "risk"]) cap(`${where} ${k}`, k, s[k]);
    if (!ids.has(s.id)) out.push(`${where}: no element has id="${s.id}" for its card to link to`);
  });

  blocks(html, "frames", "</figure>").forEach((b, i) => {
    const frames = b.split(/class="frame"/).slice(1);
    if (frames.length < 2) out.push(`frames ${i + 1}: ${frames.length} frame, needs 2 or more`);
    frames.forEach((f, j) => {
      const where = `frames ${i + 1}, frame ${j + 1}`;
      const caption = attr(" " + f, "data-caption");
      if (!caption) out.push(`${where}: no data-caption`);
      else if (words(caption) > CAPS.caption) out.push(`${where}: caption ${words(caption)} words, cap ${CAPS.caption}`);
      if (!/<svg[\s>]/.test(f)) out.push(`${where}: no inline SVG`);
    });
  });

  blocks(html, "machine", "</figure>").forEach((b, i) => {
    const where = `machine ${i + 1}`;
    const raw = b.match(/<script type="application\/json">([\s\S]*?)<\/script>/)?.[1];
    if (raw === undefined) return out.push(`${where}: no <script type="application/json"> with its events`);
    let m;
    try { m = JSON.parse(raw); } catch (e) { return out.push(`${where}: its JSON does not parse: ${e.message}`); }
    const nodes = new Set([...b.matchAll(/class="pele-node[^"]*"[^>]*data-id="([^"]+)"/g)].map((x) => x[1]));
    const edges = new Set([...b.matchAll(/class="pele-edge[^"]*"[^>]*data-id="([^"]+)"/g)].map((x) => x[1]));
    if (!nodes.size) return out.push(`${where}: no Pele chart (no .pele-node with a data-id)`);
    if (!nodes.has(m.start)) out.push(`${where}: start "${m.start}" is not a state of the chart`);
    const named = [...b.matchAll(/class="pele-node pele-state"[^>]*data-id="([^"]+)"/g)].map((x) => x[1]);
    for (const n of named) if (!m.say?.[n]) out.push(`${where}: state "${n}" has no "say" line: every state's meaning shows on the page`);
    const events = m.events || [];
    if (!events.length) out.push(`${where}: no events`);
    events.forEach((e, j) => {
      for (const k of ["from", "to"]) if (!nodes.has(e[k])) out.push(`${where}, event ${j + 1} (${e.label}): ${k} "${e[k]}" is not a state of the chart`);
      if (e.edge && !edges.has(e.edge)) out.push(`${where}, event ${j + 1} (${e.label}): edge "${e.edge}" is not in the chart`);
    });
    (m.replays || []).forEach((r) => {
      let st = m.start;
      for (const label of r.events || []) {
        const e = events.find((x) => x.label === label && x.from === st);
        if (!e) { out.push(`${where}, replay "${r.label}": "${label}" cannot happen in ${st}`); break; }
        st = e.to;
      }
    });
  });

  blocks(html, "options").forEach((b, i) => {
    const n = (b.match(/\sdata-option="/g) || []).length, picks = (b.match(/\sdata-pick[\s>=]/g) || []).length;
    if (n < 2) out.push(`options ${i + 1}: ${n} option, needs 2 or more`);
    if (picks !== 1) out.push(`options ${i + 1}: ${picks} marked data-pick, needs exactly 1`);
  });
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2];
  if (!file || process.argv.length > 3) {
    console.error("usage: check-page.mjs PAGE.html");
    process.exit(2);
  }
  let html;
  try { html = readFileSync(file, "utf8"); } catch (e) { console.error(`cannot read ${file}: ${e.message}`); process.exit(2); }
  const problems = check(html);
  console.log(problems.length ? problems.join("\n") : "ok");
  process.exit(problems.length ? 1 : 0);
}
