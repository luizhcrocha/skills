/** Everything on the decision page that can change, and the one function that changes it. */

import { type Card, type Kind, type SignOff, cardStep, openCard, picksLeft, standing } from "../../../page-kit/card.ts";
import { type Route, type Scene, lostRoutes } from "../../../page-kit/scene.ts";

/** One way a decision can go. */
export type Option = { readonly name: string; readonly does: string; readonly cost: string; readonly routes: readonly Route[] };

/** A decision as the lane wrote it. */
export type Decision = {
  readonly id: string;
  readonly kind: Kind;
  readonly scene: string;
  readonly name: string;
  readonly q: string;
  readonly why: string;
  readonly rec: number;
  readonly options: readonly Option[];
  readonly fact?: { readonly n: string; readonly text: string; readonly grid?: { readonly of: number; readonly lit: number } };
} & ({ readonly kind: "yours" | "mine" } | { readonly kind: "settled"; readonly pick: number });

/** What the chart and the cards show of the open decision: how it stands, or an option only looked at. */
export type Look = { readonly tag: "Standing" } | { readonly tag: "Trying"; readonly option: number };

/** The answer's way to the inbox. */
export type Copy = { readonly tag: "NotCopied" } | { readonly tag: "Copied"; readonly text: string } | { readonly tag: "CopyByHand"; readonly text: string };

/** The page now. */
export type App = {
  readonly cards: Readonly<Record<string, Card>>;
  readonly signOff: SignOff;
  readonly open: string;
  readonly look: Look;
  readonly copy: Copy;
};

/** What can happen to it. */
export type AppEvent =
  | { readonly tag: "OpenDecision"; readonly id: string }
  | { readonly tag: "ChooseOption"; readonly id: string; readonly option: number }
  | { readonly tag: "Sign"; readonly verdict: number }
  | { readonly tag: "CopyEnded"; readonly text: string; readonly ok: boolean };

/** The page as it opens, on `wanted` when it is one of the decisions. */
export const openApp = (decisions: readonly [Decision, ...Decision[]], wanted: string): App => ({
  cards: Object.fromEntries(decisions.map((d) => [d.id, openCard(d.kind, d.kind === "settled" ? d.pick : d.rec)])),
  signOff: { tag: "Unsigned" },
  open: (decisions.find((d) => d.id === wanted) ?? decisions[0]).id,
  look: { tag: "Standing" },
  copy: { tag: "NotCopied" },
});

/** Every move the page can make. Choosing an option of a settled decision only shows it. */
export const appStep = (app: App, event: AppEvent, decisions: readonly Decision[]): App => {
  switch (event.tag) {
    case "OpenDecision":
      return decisions.some((d) => d.id === event.id) ? { ...app, open: event.id, look: { tag: "Standing" } } : app;
    case "ChooseOption": {
      const decision = decisions.find((d) => d.id === event.id);
      const card = app.cards[event.id];
      if (decision === undefined || card === undefined) return app;
      const step = cardStep(card, { tag: "Pick", option: event.option }, decision.rec);
      return step.ok
        ? { ...app, open: event.id, look: { tag: "Standing" }, copy: { tag: "NotCopied" }, cards: { ...app.cards, [event.id]: step.state } }
        : { ...app, open: event.id, look: { tag: "Trying", option: event.option } };
    }
    case "Sign":
      return { ...app, signOff: { tag: "Signed", verdict: event.verdict }, copy: { tag: "NotCopied" } };
    case "CopyEnded":
      return { ...app, copy: { tag: event.ok ? "Copied" : "CopyByHand", text: event.text } };
  }
};

/** The option the chart draws for a decision: the one tried, the one that stands, else the one recommended. */
export const drawnOption = (app: App, decision: Decision): number => {
  if (app.open === decision.id && app.look.tag === "Trying") return app.look.option;
  const card = app.cards[decision.id];
  return (card && standing(card, decision.rec)) ?? decision.rec;
};

/** How many answers the page still waits for. */
export const left = (app: App): number => picksLeft(Object.values(app.cards), app.signOff);

/** What is wrong with the content that its schema can't see, one line each. */
export const problems = (scenes: Readonly<Record<string, Scene>>, decisions: readonly Decision[]): readonly string[] =>
  decisions.flatMap((d) => {
    const scene = scenes[d.scene];
    const picks = [d.rec, ...(d.kind === "settled" ? [d.pick] : [])];
    return [
      ...picks.filter((pick) => d.options[pick] === undefined).map((pick) => `${d.id}: there is no option ${pick}`),
      ...(scene === undefined
        ? [`${d.id}: there is no scene "${d.scene}"`]
        : d.options.flatMap((o) => lostRoutes(scene, o.routes).map((place) => `${d.id}, ${o.name}: there is no place "${place}"`))),
      ...(decisions.filter((other) => other.id === d.id).length > 1 ? [`${d.id}: two decisions share this id`] : []),
    ];
  });
