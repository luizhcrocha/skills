import { describe, expect, test } from "bun:test";

import { type Card, cardStep, openCard, picksLeft, standing } from "./card.ts";
import { type Feed, type FeedEvent, SILENT_AFTER_MS, feedStep } from "./feed.ts";

const REC = 0;
const pick = (option: number) => ({ tag: "Pick", option }) as const;

describe("a decision", () => {
  const moves: [Card, number, Card | "refused"][] = [
    [{ tag: "Asked" }, 0, { tag: "Answered", pick: 0 }],
    [{ tag: "Asked" }, 1, { tag: "Answered", pick: 1 }],
    [{ tag: "Answered", pick: 1 }, 0, { tag: "Answered", pick: 0 }],
    [{ tag: "Assumed" }, 0, { tag: "Assumed" }],
    [{ tag: "Assumed" }, 1, { tag: "Overruled", pick: 1 }],
    [{ tag: "Overruled", pick: 1 }, 2, { tag: "Overruled", pick: 2 }],
    [{ tag: "Overruled", pick: 1 }, 0, { tag: "Assumed" }],
    [{ tag: "Settled", pick: 1 }, 0, "refused"],
  ];
  test.each(moves)("%j, pick %i -> %j", (from, option, to) => {
    const step = cardStep(from, pick(option), REC);
    expect(step.ok ? step.state : "refused").toEqual(to);
  });
  test("a refusal names the state and the event", () => {
    expect(cardStep({ tag: "Settled", pick: 1 }, pick(0), REC)).toEqual({ ok: false, refused: "Settled takes no Pick" });
  });
  test("only an asked card has no standing option", () => {
    const opened = [openCard("yours", 0), openCard("mine", 0), openCard("settled", 2)];
    expect(opened.map((card) => standing(card, REC))).toEqual([undefined, 0, 2]);
  });
  test("an answer is complete once nothing is asked and the page is signed", () => {
    const rest: Card[] = [{ tag: "Assumed" }, { tag: "Settled", pick: 0 }];
    expect(picksLeft([{ tag: "Asked" }, ...rest], { tag: "Unsigned" })).toBe(2);
    expect(picksLeft([{ tag: "Answered", pick: 1 }, ...rest], { tag: "Signed", verdict: 0 })).toBe(0);
  });
});

describe("a feed", () => {
  const at = 1_000_000;
  const late = at + SILENT_AFTER_MS + 1;
  const moves: [string, Feed, FeedEvent, Feed][] = [
    ["waits with no data", { tag: "Waiting" }, { tag: "Tick", now: late }, { tag: "Waiting" }],
    ["is fresh on data", { tag: "Waiting" }, { tag: "Read", fedAt: at, now: at + 1 }, { tag: "Fresh", at }],
    ["stays fresh to the limit", { tag: "Fresh", at }, { tag: "Tick", now: at + SILENT_AFTER_MS }, { tag: "Fresh", at }],
    ["goes silent past it", { tag: "Fresh", at }, { tag: "Tick", now: late }, { tag: "Silent", since: at }],
    ["stays silent on old data", { tag: "Silent", since: at }, { tag: "Read", fedAt: at, now: late }, { tag: "Silent", since: at }],
    ["comes back on new data", { tag: "Silent", since: at }, { tag: "Read", fedAt: late, now: late }, { tag: "Fresh", at: late }],
  ];
  test.each(moves)("%s", (_name, from, event, to) => {
    expect(feedStep(from, event)).toEqual(to);
  });
});
