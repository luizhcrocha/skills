/** A decision on a page, and the reader's answer to the whole page. Each changes only in its step function. */

/** Who a decision belongs to when the page is written. */
export type Kind = "yours" | "mine" | "settled";

/** Where one decision stands. Only the states that hold a pick have one. */
export type Card =
  | { readonly tag: "Asked" }
  | { readonly tag: "Answered"; readonly pick: number }
  | { readonly tag: "Assumed" }
  | { readonly tag: "Overruled"; readonly pick: number }
  | { readonly tag: "Settled"; readonly pick: number };

/** What the reader does to a decision. */
export type CardEvent = { readonly tag: "Pick"; readonly option: number };

/** A step taken, or refused with the state and event it was refused for. */
export type Step<S> = { readonly ok: true; readonly state: S } | { readonly ok: false; readonly refused: string };

/** The state a decision opens in: a settled one carries the pick that settled it. */
export const openCard = (kind: Kind, settledPick: number): Card => {
  switch (kind) {
    case "yours":
      return { tag: "Asked" };
    case "mine":
      return { tag: "Assumed" };
    case "settled":
      return { tag: "Settled", pick: settledPick };
  }
};

/** Every move a decision can make. `recommended` is the option the page recommends. */
export const cardStep = (card: Card, event: CardEvent, recommended: number): Step<Card> => {
  switch (card.tag) {
    case "Asked":
    case "Answered":
      return { ok: true, state: { tag: "Answered", pick: event.option } };
    case "Assumed":
    case "Overruled":
      return {
        ok: true,
        state: event.option === recommended ? { tag: "Assumed" } : { tag: "Overruled", pick: event.option },
      };
    case "Settled":
      return { ok: false, refused: `${card.tag} takes no ${event.tag}` };
  }
};

/** The option that holds in this state; undefined while the reader has not picked one. */
export const standing = (card: Card, recommended: number): number | undefined => {
  switch (card.tag) {
    case "Asked":
      return undefined;
    case "Assumed":
      return recommended;
    case "Answered":
    case "Overruled":
    case "Settled":
      return card.pick;
  }
};

/** The reader's verdict on the page as a whole. */
export type SignOff = { readonly tag: "Unsigned" } | { readonly tag: "Signed"; readonly verdict: number };

/** What is still missing before the answer can be copied. */
export const picksLeft = (cards: readonly Card[], signOff: SignOff): number =>
  cards.filter((card) => card.tag === "Asked").length + (signOff.tag === "Unsigned" ? 1 : 0);
