import { describe, expect, test } from "bun:test";

import { type App, type AppEvent, type Decision, appStep, drawnOption, left, openApp, problems } from "./app.ts";

const option = (name: string, to = "b") => ({ name, does: "", cost: "", routes: [{ from: "a", to, says: "" }] });
const base = { scene: "s", name: "", q: "", why: "", rec: 0, options: [option("A"), option("B")] };
const DECISIONS: [Decision, ...Decision[]] = [
  { ...base, id: "his", kind: "yours" },
  { ...base, id: "mine", kind: "mine" },
  { ...base, id: "done", kind: "settled", pick: 1 },
];
const place = { x: 0, y: 0, name: "", glyph: "town" };
const SCENES = { s: { places: { a: place, b: place }, routes: [] } };

const run = (...events: AppEvent[]): App => events.reduce((app, event) => appStep(app, event, DECISIONS), openApp(DECISIONS, ""));

describe("the decision page", () => {
  test("opens on the linked decision, else on the first", () => {
    expect([openApp(DECISIONS, "mine").open, openApp(DECISIONS, "gone").open]).toEqual(["mine", "his"]);
  });
  test("choosing an option of a settled decision shows it and leaves the pick", () => {
    const app = run({ tag: "ChooseOption", id: "done", option: 0 });
    expect(app.cards["done"]).toEqual({ tag: "Settled", pick: 1 });
    expect(drawnOption(app, DECISIONS[2] as Decision)).toBe(0);
  });
  test("leaving a decision ends the look at its option", () => {
    const app = run({ tag: "ChooseOption", id: "done", option: 0 }, { tag: "OpenDecision", id: "his" });
    expect(drawnOption(app, DECISIONS[2] as Decision)).toBe(1);
  });
  test("a pick after copying asks for a new copy", () => {
    const app = run({ tag: "CopyEnded", text: "x", ok: true }, { tag: "ChooseOption", id: "his", option: 1 });
    expect(app.copy).toEqual({ tag: "NotCopied" });
  });
  test("waits only for his decisions and the sign-off", () => {
    expect(left(run())).toBe(2);
    expect(left(run({ tag: "ChooseOption", id: "his", option: 0 }, { tag: "Sign", verdict: 0 }))).toBe(0);
  });
  test("an unknown decision changes nothing", () => {
    expect(run({ tag: "OpenDecision", id: "gone" }, { tag: "ChooseOption", id: "gone", option: 0 })).toEqual(run());
  });
  test("content its schema can't fault is still named", () => {
    expect(problems(SCENES, DECISIONS)).toEqual([]);
    const bad: Decision = { ...base, id: "x", kind: "settled", pick: 5, options: [option("A", "nowhere")] };
    expect(problems(SCENES, [bad])).toEqual(["x: there is no option 5", 'x, A: there is no place "nowhere"']);
    expect(problems({}, [{ ...bad, pick: 0 }])).toEqual(['x: there is no scene "s"']);
  });
});
