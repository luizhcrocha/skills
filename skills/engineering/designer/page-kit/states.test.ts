import { describe, expect, test } from "bun:test";

import { type Feed, type FeedEvent, SILENT_AFTER_MS, feedStep } from "./feed.ts";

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
