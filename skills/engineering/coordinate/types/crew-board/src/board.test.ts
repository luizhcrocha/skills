import { describe, expect, test } from "bun:test";

import { type Lane, ago, charted, listed, marksOf, ordered, parseBoard, placeOf, reachOf, standingOf } from "./board.ts";

const NOW = Date.parse("2026-12-21T20:00:00Z");
const feed = (more: object) => parseBoard({ fedAt: "2026-12-21T20:00:00Z", ...more });
const lane = (name: string, more: Partial<Lane> = {}): Lane => ({ lane: name, machine: undefined, about: undefined, life: undefined, next: undefined, since: NOW - 1000, ended: undefined, landed: undefined, ...more });

describe("the board's data", () => {
  test("needs only the time fleet wrote it", () => {
    expect([parseBoard(null), parseBoard([]), parseBoard({}), parseBoard({ fedAt: "soon" })]).toEqual([undefined, undefined, undefined, undefined]);
    expect(feed({})?.fedAt).toBe(NOW);
  });
  test("a list fleet left out is not an empty one", () => {
    expect([feed({})?.asks, feed({ asks: [] })?.asks]).toEqual([undefined, []]);
  });
  test("a field it doesn't know, or can't read, costs nothing else", () => {
    const board = feed({ lanes: [{ lane: "a", since: 5, about: "x", mood: "good" }, { about: "no name" }, "junk"] });
    expect(board?.lanes?.map(({ lane, about, since }) => ({ lane, about, since }))).toEqual([{ lane: "a", about: "x", since: undefined }]);
  });
  test("a page's address is followed only over http", () => {
    const board = feed({ pages: [{ title: "ok", url: "https://hub/x" }, { title: "bad", url: "javascript:alert(1)" }] });
    expect(board?.pages?.map((page) => page.url)).toEqual(["https://hub/x", undefined]);
  });
});

describe("the tasks", () => {
  const task = (id: string, state: string, more: object = {}) => ({ id, title: `The ${id}`, state, since: "2026-12-21T19:00:00Z", ...more });
  test("left out by fleet are not told, which an empty list is not", () => {
    expect([feed({})?.tasks, feed({ tasks: [] })?.tasks]).toEqual([undefined, []]);
  });
  test("keep the state fleet recorded, and a lane that is in no lanes entry", () => {
    const board = feed({ lanes: [], tasks: [task("T1", "held", { lane: "far", on: ["T2", 5] }), { id: "T3", title: "no state" }] });
    expect(board?.tasks?.map(({ id, state, lane, on, since }) => ({ id, state, lane, on, since }))).toEqual([{ id: "T1", state: "held", lane: "far", on: ["T2"], since: NOW - 3_600_000 }]);
  });
  test("stay in fleet's order, the closed apart; a state the page doesn't know is not closed", () => {
    const { open, closed } = listed(feed({ tasks: [task("T1", "done"), task("T5", "ready"), task("T2", "paused"), task("T3", "split"), task("T4", "dropped")] })?.tasks ?? []);
    expect([open, closed].map((some) => some.map((one) => one.id))).toEqual([["T5", "T2"], ["T1", "T3", "T4"]]);
  });
});

describe("the lanes", () => {
  const asks = [{ id: "m1", lane: "asks", title: "?", holds: undefined, at: NOW }];
  test("an ended lane stays ended whatever it had asked", () => {
    expect([lane("asks"), lane("other"), lane("x", { ended: NOW, landed: true }), lane("asks", { ended: NOW })].map((one) => standingOf(one, asks))).toEqual(["waiting", "working", "landed", "ended"]);
  });
  test("a lane that has not started is not at work, but its ask still waits on Luiz", () => {
    expect([lane("x", { life: "Queued" }), lane("x", { life: "waiting" }), lane("x", { life: "Suspended" }), lane("asks", { life: "Queued" })].map((one) => standingOf(one, asks))).toEqual(["queued", "queued", "working", "waiting"]);
  });
  test("those that wait on Luiz come first, the ended last", () => {
    expect(ordered([lane("done", { ended: NOW }), lane("next", { life: "Queued" }), lane("old", { since: 1 }), lane("new"), lane("asks")], asks).map((one) => one.lane)).toEqual(["asks", "new", "old", "next", "done"]);
  });
  test("that ended over a day ago leave the chart; an open one never does", () => {
    const HOUR = 3_600_000;
    const { drawn, earlier } = charted([lane("open", { since: 1 }), lane("today", { ended: NOW - 23 * HOUR }), lane("before", { ended: NOW - 25 * HOUR })], NOW);
    expect([drawn, earlier].map((some) => some.map((one) => one.lane))).toEqual([["open", "today"], ["before"]]);
  });
  test("are drawn over six hours at least and two weeks at most", () => {
    const days = (since: number) => reachOf([lane("a", { since })], NOW) / 86_400_000;
    expect([days(NOW), days(NOW - 3 * 86_400_000), days(0)]).toEqual([0.25, 3, 14]);
    expect(reachOf([lane("a", { since: undefined, ended: NOW - 86_400_000 })], NOW)).toBe(86_400_000);
  });
});

describe("the time axis", () => {
  const DAY = 86_400_000;
  test("runs from its reach to now, and holds what is older at its end", () => {
    expect([14 * DAY, 0, 30 * DAY, -DAY].map((past) => placeOf(NOW - past, NOW, 14 * DAY))).toEqual([0, 1, 0, 1]);
  });
  test("gives the last hour room among two weeks", () => {
    expect(1 - placeOf(NOW - DAY / 24, NOW, 14 * DAY)).toBeGreaterThan(0.05);
  });
  test("names moments a reader can tell apart", () => {
    expect(marksOf(DAY).map(({ says }) => says)).toEqual(["1 day", "12 h", "6 h", "3 h", "1 h"]);
    expect(marksOf(14 * DAY).map(({ says }) => says)).toEqual(["14 days", "7 days", "4 days", "2 days", "12 h"]);
  });
});

test("ages use the largest unit that says them", () => {
  expect([10_000, 5 * 60_000, 3 * 3_600_000, 72 * 3_600_000].map((past) => ago(NOW - past, NOW))).toEqual(["just now", "5 min ago", "3 h ago", "3 days ago"]);
});
