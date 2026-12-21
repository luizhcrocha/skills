/** Puts the decision page on screen: every click is an event for appStep, every draw reads the state it returned. */

import type { Card, Kind } from "../../../page-kit/card.ts";
import { standing } from "../../../page-kit/card.ts";
import { byId, esc, rich } from "../../../page-kit/html.ts";
import { type Section, type Stamp, faultBand, reading, stamped } from "../../../page-kit/reading.ts";
import { INSET, MAIN, type Scene, drawScene } from "../../../page-kit/scene.ts";
import { type AppEvent, type Decision, appStep, drawnOption, left, openApp, problems } from "./app.ts";

type Content = {
  readonly title: string;
  readonly lede: string;
  readonly note?: string;
  readonly verdict: { readonly q: string; readonly options: readonly string[] };
  readonly scenes: Readonly<Record<string, Scene>>;
  readonly glyphs?: Readonly<Record<string, string>>;
  readonly decisions: readonly [Decision, ...Decision[]];
  readonly reading?: readonly Section[];
  readonly page?: Stamp;
};

// SAFETY: fleet page checked the content against this type's schema before it filled the shell.
const content = JSON.parse(byId("content").textContent ?? "") as Content;
const { decisions, scenes, glyphs = {} } = content;
const letter = (index: number): string => String.fromCharCode(65 + index);

const GROUPS: readonly (readonly [Kind, string])[] = [
  ["yours", "Yours to decide"],
  ["mine", "Mine, unless you object"],
  ["settled", "You already settled"],
];

/** How a decision stands, said to the reader. */
const stands = (card: Card, rec: number): string => {
  switch (card.tag) {
    case "Asked":
      return "Waiting for your pick.";
    case "Answered":
      return card.pick === rec ? "You agree with me." : "You chose otherwise.";
    case "Assumed":
      return "I decided this. Pick another to overrule me.";
    case "Overruled":
      return "You overruled me.";
    case "Settled":
      return "Settled. Ask me to reopen it.";
  }
};

let app = openApp(decisions, location.hash.slice(1));
const decisionOf = (id: string): Decision => decisions.find((d) => d.id === id) ?? decisions[0];
const cardOf = (d: Decision): Card => app.cards[d.id] ?? { tag: "Asked" };

const answer = (): string =>
  [
    content.title,
    `${content.verdict.q}: ${app.signOff.tag === "Signed" ? content.verdict.options[app.signOff.verdict] : "not signed"}`,
    ...decisions
      .filter((d) => d.kind !== "settled")
      .map((d) => {
        const card = cardOf(d);
        const pick = standing(card, d.rec);
        return `${d.name}: ${pick === undefined ? "no pick" : `${letter(pick)}, ${d.options[pick]?.name}`}${card.tag === "Overruled" ? " (overruled)" : ""}`;
      }),
  ].join("\n");

const grid = ({ of, lit }: { readonly of: number; readonly lit: number }): string => {
  const columns = 43;
  const chosen = new Set<number>();
  for (let step = 1; chosen.size < Math.min(lit, of); step += 1) chosen.add(Math.floor(((step * 0.618034) % 1) * of));
  const mark = (index: number, wide: number) => `M${(index % columns) * 5 - wide} ${Math.floor(index / columns) * 9 - wide}h${3 + 2 * wide}v${7 + 2 * wide}h${-3 - 2 * wide}z`;
  const all = Array.from({ length: of }, (_, index) => index);
  return `<svg viewBox="-2 -2 ${columns * 5 + 2} ${Math.ceil(of / columns) * 9 + 3}" role="img" aria-label="${lit} of ${of} marks lit"><path d="${all.filter((i) => !chosen.has(i)).map((i) => mark(i, 0)).join("")}" fill="var(--shoal)" stroke="var(--line)" stroke-width=".5"/><path d="${[...chosen].map((i) => mark(i, 1)).join("")}" fill="var(--route)"/></svg>`;
};

/** The lists and the open decision's cards: drawn once a decision opens, then only marked. */
const drawLists = (): void => {
  byId("lists").innerHTML = GROUPS.map(([kind, title]) => {
    const own = decisions.filter((d) => d.kind === kind);
    if (own.length === 0) return "";
    return `<div class="group">${title}</div><ul class="list">${own
      .map(
        (d) =>
          `<li data-id="${esc(d.id)}"><button class="name" type="button"><b>${esc(d.name)}</b><span></span></button><div class="switch" role="group" aria-label="${esc(d.name)}">${d.options
            .map((o, i) => `<button class="stop" type="button" data-option="${i}" data-rec="${i === d.rec}" aria-label="${letter(i)}, ${esc(o.name)}${i === d.rec ? ", recommended" : ""}"${kind === "settled" ? " disabled" : ""}>${letter(i)}</button>`)
            .join("")}</div></li>`,
      )
      .join("")}</ul>`;
  }).join("");
};

const drawCards = (d: Decision): void => {
  const scene = scenes[d.scene];
  if (scene === undefined) return;
  const calm = scene.insets === "whole" ? scene.routes : [];
  const fact = d.fact ? `<div class="fact"><strong>${esc(d.fact.n)}</strong><p>${rich(d.fact.text)}</p>${d.fact.grid ? grid(d.fact.grid) : ""}</div>` : "";
  const options = d.options
    .map(
      (o, i) =>
        `<button class="option" type="button" data-option="${i}">${drawScene(scene, { lit: o.routes, calm }, INSET, glyphs)}<strong><b>${letter(i)}</b> ${esc(o.name)}</strong><span>${rich(o.does)}</span><span class="cost">${rich(o.cost)}</span><span class="tag"></span></button>`,
    )
    .join("");
  const beside = d.options.length < 3;
  byId("cards").innerHTML = `<div class="options">${options}${beside ? fact : ""}</div>${beside ? "" : fact}`;
  byId("q").textContent = d.q;
  byId("why").innerHTML = rich(d.why);
};

const mark = (): void => {
  const open = decisionOf(app.open);
  const drawn = drawnOption(app, open);
  const card = cardOf(open);
  const pick = standing(card, open.rec);
  for (const row of document.querySelectorAll<HTMLElement>(".list li")) {
    const d = decisionOf(row.dataset["id"] ?? "");
    const state = cardOf(d);
    const holds = standing(state, d.rec);
    row.dataset["open"] = String(d.id === open.id);
    row.dataset["state"] = state.tag;
    row.querySelector(".name")?.setAttribute("aria-current", String(d.id === open.id));
    const says = row.querySelector(".name span");
    if (says) says.textContent = holds === undefined ? "Not picked yet" : (d.options[holds]?.name ?? "");
    row.querySelectorAll(".stop").forEach((stop, i) => stop.setAttribute("aria-pressed", String(i === holds)));
  }
  const scene = scenes[open.scene];
  if (scene) {
    const others = decisions.filter((d) => d.id !== open.id && d.scene === open.scene);
    const calm = [...scene.routes, ...others.flatMap((d) => d.options[standing(cardOf(d), d.rec) ?? d.rec]?.routes ?? [])];
    byId("chart").innerHTML = drawScene(scene, { lit: open.options[drawn]?.routes ?? [], calm }, MAIN, glyphs);
  }
  const how =
    app.look.tag === "Trying"
      ? `Only a look: ${letter(pick ?? open.rec)} is settled.`
      : card.tag === "Asked"
        ? "Drawn as I recommend it, until you pick."
        : "Drawn with every other pick as it stands.";
  byId("caption").innerHTML = `<b>${letter(drawn)}, ${esc(open.options[drawn]?.name ?? "")}.</b> ${how}`;
  document.querySelectorAll<HTMLElement>(".option").forEach((button, i) => {
    button.dataset["drawn"] = String(i === drawn);
    button.setAttribute("aria-pressed", String(i === pick));
    const tag = button.querySelector(".tag");
    if (tag) tag.innerHTML = [i === open.rec ? "I recommend this." : "", i === pick && card.tag !== "Assumed" ? "<i>You picked this.</i>" : ""].filter(Boolean).join(" ");
  });
  byId("stands").textContent = stands(card, open.rec);
  byId("stands").dataset["stands"] = card.tag;
  const { signOff, copy } = app;
  byId("verdict").querySelectorAll("button").forEach((button, i) => button.setAttribute("aria-pressed", String(signOff.tag === "Signed" && signOff.verdict === i)));
  const waiting = left(app);
  const button = byId("copy");
  button.toggleAttribute("disabled", waiting > 0);
  button.textContent = waiting > 0 ? `${waiting} ${waiting === 1 ? "pick" : "picks"} left` : "Copy my picks";
  byId("how").textContent = {
    NotCopied: "Answer in the inbox. To object, copy your picks and paste them in the ask's chat.",
    Copied: "Copied. Paste this in the ask's chat:",
    CopyByHand: "Select this, copy it, and paste it in the ask's chat:",
  }[copy.tag];
  byId("copied").hidden = copy.tag === "NotCopied";
  byId("copied").textContent = copy.tag === "NotCopied" ? "" : copy.text;
};

const send = (event: AppEvent): void => {
  const before = app.open;
  app = appStep(app, event, decisions);
  if (app.open !== before) drawCards(decisionOf(app.open));
  mark();
};

const optionOf = (target: EventTarget | null, selector: string): number | undefined => {
  const button = target instanceof Element ? target.closest<HTMLElement>(selector) : null;
  return button?.dataset["option"] === undefined ? undefined : Number(button.dataset["option"]);
};

document.title = content.title;
byId("title").textContent = content.title;
byId("lede").innerHTML = rich(content.lede);
byId("verdict-q").textContent = content.verdict.q;
byId("verdict").innerHTML = content.verdict.options.map((option) => `<button type="button">${esc(option)}</button>`).join("");
byId("reading").innerHTML = reading(content.reading ?? [], scenes, glyphs);
byId("stamp").textContent = [stamped(content.page), content.note ?? ""].filter(Boolean).join(" ");
byId("fault").innerHTML = faultBand(problems(scenes, decisions));
drawLists();
drawCards(decisionOf(app.open));
mark();

byId("lists").addEventListener("click", ({ target }) => {
  const id = target instanceof Element ? target.closest<HTMLElement>("li")?.dataset["id"] : undefined;
  if (id === undefined) return;
  const option = optionOf(target, ".stop");
  send(option === undefined ? { tag: "OpenDecision", id } : { tag: "ChooseOption", id, option });
  if (option === undefined && matchMedia("(max-width: 820px)").matches) byId("water").scrollIntoView();
});
byId("cards").addEventListener("click", ({ target }) => {
  const option = optionOf(target, ".option");
  if (option !== undefined) send({ tag: "ChooseOption", id: app.open, option });
});
byId("verdict").addEventListener("click", ({ target }) => {
  const verdict = [...byId("verdict").children].findIndex((button) => button === target);
  if (verdict >= 0) send({ tag: "Sign", verdict });
});
byId("copy").addEventListener("click", async () => {
  const text = answer();
  const ok = await navigator.clipboard.writeText(text).then(
    () => true,
    () => false,
  );
  send({ tag: "CopyEnded", text, ok });
});
addEventListener("hashchange", () => send({ tag: "OpenDecision", id: location.hash.slice(1) }));
