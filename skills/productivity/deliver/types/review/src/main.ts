/** Puts a review brief on screen. Nothing on it changes: the yes is given in the inbox. */

import { byId, esc, rich } from "../../../../../engineering/designer/page-kit/html.ts";
import { type Section, type Stamp, faultBand, reading, stamped } from "../../../../../engineering/designer/page-kit/reading.ts";
import { type Route, type Scene, type Size, drawScene, lostRoutes } from "../../../../../engineering/designer/page-kit/scene.ts";

type Checked = "passed" | "failed" | "unchecked";
type Content = {
  readonly title: string;
  readonly does: string;
  readonly ask: string;
  readonly size?: { readonly files: number; readonly added: number; readonly removed: number };
  readonly scene: Scene;
  readonly was: readonly Route[];
  readonly now: readonly Route[];
  readonly before: string;
  readonly after: string;
  readonly glyphs?: Readonly<Record<string, string>>;
  readonly risks: readonly { readonly risk: string; readonly stops: string; readonly checked: Checked; readonly proof: string }[];
  readonly undo: string;
  readonly reading?: readonly Section[];
  readonly page?: Stamp;
};

// SAFETY: fleet page checked the content against this type's schema before it filled the shell.
const content = JSON.parse(byId("content").textContent ?? "") as Content;
const { scene, risks, glyphs = {} } = content;

/** Half the page: large enough lettering to read beside its twin. */
const HALF: Size = { name: "main", width: 580, height: 330, scale: 1, saysSize: 13.5, nameSize: 17 };
/** A phone's width: drawn for it, so that nothing is cut off. */
const PHONE: Size = { name: "main", width: 358, height: 300, scale: 0.9, saysSize: 12.5, nameSize: 15 };

const WORDS: Readonly<Record<Checked, string>> = { passed: "Checked.", failed: "This failed.", unchecked: "Not checked." };
const SIGNS: Readonly<Record<Checked, string>> = {
  passed: '<path d="M-6 0-2 5 6-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  failed: '<path d="M-5-5 5 5M-5 5 5-5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  unchecked: '<circle r="6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="3 2.6"/>',
};

const count = (checked: Checked): number => risks.filter((one) => one.checked === checked).length;
const tally = [
  `${count("passed")} of ${risks.length} risks checked`,
  ...(count("failed") > 0 ? [`${count("failed")} failed`] : []),
  ...(content.size ? [`${content.size.files} ${content.size.files === 1 ? "file" : "files"}, ${content.size.added} lines added and ${content.size.removed} removed`] : []),
];

document.title = content.title;
byId("title").textContent = content.title;
byId("does").innerHTML = rich(content.does);
byId("ask").textContent = content.ask;
byId("tally").innerHTML = tally.map((line) => `${esc(line)}.`).join("<br>");
const phone = matchMedia("(max-width: 560px)");
const drawPair = (): void => {
  const size = phone.matches ? PHONE : HALF;
  byId("was").innerHTML = drawScene(scene, { lit: content.was, calm: scene.routes }, size, glyphs);
  byId("now").innerHTML = drawScene(scene, { lit: content.now, calm: scene.routes }, size, glyphs);
};
drawPair();
phone.addEventListener("change", drawPair);
byId("before").innerHTML = rich(content.before);
byId("after").innerHTML = rich(content.after);
byId("risks").innerHTML = risks
  .map(({ risk, stops, checked, proof }) => `<li data-checked="${checked}"><h3>${esc(risk)}</h3><div><p>${rich(stops)}</p><p class="proof"><svg width="20" height="20" viewBox="-10 -10 20 20" aria-hidden="true">${SIGNS[checked]}</svg><span><b>${WORDS[checked]}</b> ${rich(proof)}</span></p></div></li>`)
  .join("");
byId("undo").innerHTML = rich(content.undo);
byId("reading").innerHTML = reading(content.reading ?? [], { change: scene }, glyphs);
byId("stamp").textContent = stamped(content.page);
const lost = [...new Set(lostRoutes(scene, [...scene.routes, ...content.was, ...content.now]))];
document.body.insertAdjacentHTML("afterbegin", faultBand(lost.map((place) => `there is no place "${place}"`)));
