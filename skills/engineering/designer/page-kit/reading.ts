/** The reading sections under a page, and the line that says who wrote it. */

import { esc, rich } from "./html.ts";
import { MAIN, PHONE, type Route, type Scene, drawScene } from "./scene.ts";

/** One section: a heading that says its point, then any of a paragraph, a drawing, a table, steps or a list. */
export type Section = {
  readonly h: string;
  readonly p?: string;
  readonly figure?: { readonly scene: string; readonly routes: readonly Route[]; readonly caption: string };
  readonly table?: { readonly caption: string; readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] };
  readonly steps?: readonly string[];
  readonly list?: readonly string[];
};

const table = ({ caption, head, rows }: NonNullable<Section["table"]>): string =>
  `<div class="wide"><table><caption>${esc(caption)}</caption><thead><tr>${head.map((cell) => `<th scope="col">${esc(cell)}</th>`).join("")}</tr></thead><tbody>${rows
    .map((row) => `<tr>${row.map((cell, index) => (index === 0 ? `<th scope="row">${rich(cell)}</th>` : `<td data-head="${esc(head[index] ?? "")}">${rich(cell)}</td>`)).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

const items = (tag: "ol" | "ul", entries: readonly string[]): string => `<${tag}>${entries.map((entry) => `<li>${rich(entry)}</li>`).join("")}</${tag}>`;

/** A section's drawing, once for a wide page and once for a phone: the stylesheet shows the one that fits. */
const drawing = (scene: Scene, lit: readonly Route[], glyphs: Readonly<Record<string, string>>): string =>
  ([["at-wide", MAIN], ["at-phone", PHONE]] as const).map(([at, size]) => `<div class="scroll ${at}">${drawScene(scene, { lit, calm: scene.routes }, size, glyphs)}</div>`).join("");

/** The sections as markup. */
export const reading = (sections: readonly Section[], scenes: Readonly<Record<string, Scene>>, glyphs: Readonly<Record<string, string>>): string =>
  sections
    .map((section) => {
      const scene = section.figure && scenes[section.figure.scene];
      const figure =
        section.figure && scene
          ? `<figure class="chart">${drawing(scene, section.figure.routes, glyphs)}<figcaption>${rich(section.figure.caption)}</figcaption></figure>`
          : "";
      return `<section><h2>${esc(section.h)}</h2>${section.p ? `<p>${rich(section.p)}</p>` : ""}${figure}${section.table ? table(section.table) : ""}${section.steps ? items("ol", section.steps) : ""}${section.list ? items("ul", section.list) : ""}</section>`;
    })
    .join("");

/** Who made the page and when, as `fleet page` stamps it. A page filled by hand has no stamp. */
export type Stamp =
  | { readonly kind: "written"; readonly by: string; readonly at: string; readonly rev: number; readonly tstack: string }
  | { readonly kind: "live"; readonly data: string };

/** The stamp in words, "" for a page with none. */
export const stamped = (stamp: Stamp | undefined): string => {
  if (stamp?.kind !== "written") return "";
  const day = new Date(stamp.at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return `Written ${day} by ${stamp.by}${stamp.rev > 1 ? `, version ${stamp.rev}` : ""}.`;
};

/** A band over the page that names what is wrong with its content. */
export const faultBand = (faults: readonly string[]): string =>
  faults.length === 0 ? "" : `<div class="fault" role="alert"><p>This page's content has mistakes. Its author should publish it again.</p>${items("ul", faults)}</div>`;
