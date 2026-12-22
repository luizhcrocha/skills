/** data.json, as fleet writes it, parsed. A field that is missing or misshapen is undefined, and the page says so. */

export type Lane = {
  readonly lane: string;
  readonly machine: string | undefined;
  readonly about: string | undefined;
  readonly life: string | undefined;
  readonly next: string | undefined;
  readonly since: number | undefined;
  readonly ended: number | undefined;
  readonly landed: boolean | undefined;
};
export type Ask = { readonly id: string; readonly lane: string | undefined; readonly title: string; readonly holds: string | undefined; readonly at: number | undefined };
export type Page = {
  readonly lane: string | undefined;
  readonly title: string;
  readonly type: string | undefined;
  readonly url: string | undefined;
  readonly at: number | undefined;
  readonly life: string | undefined;
  readonly until: number | undefined;
};
/** `state` is the name fleet recorded, one this page may not know. `lane` holds it or built it, and may be in no lane's entry. */
export type Task = {
  readonly id: string;
  readonly title: string;
  readonly state: string;
  readonly on: readonly string[];
  readonly lane: string | undefined;
  readonly change: string | undefined;
  readonly area: string | undefined;
  readonly why: string | undefined;
  readonly since: number | undefined;
};
export type Machine = { readonly name: string; readonly link: string | undefined; readonly lastHeard: number | undefined };
export type Note = { readonly name: string; readonly text: string; readonly at: number | undefined };

/** What fleet last said of a crew. A list is undefined when fleet did not send it, which is not the same as empty. */
export type Board = {
  readonly fedAt: number;
  readonly objective: string | undefined;
  readonly captain: string | undefined;
  readonly machines: readonly Machine[] | undefined;
  readonly lanes: readonly Lane[] | undefined;
  readonly asks: readonly Ask[] | undefined;
  readonly pages: readonly Page[] | undefined;
  readonly docs: readonly Note[] | undefined;
  readonly rulings: readonly Note[] | undefined;
  readonly tasks: readonly Task[] | undefined;
};

type Fields = Readonly<Record<string, unknown>>;
const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): string | undefined => (typeof value === "string" && value !== "" ? value : undefined);
const time = (value: unknown): number | undefined => {
  const at = typeof value === "string" ? Date.parse(value) : Number.NaN;
  return Number.isNaN(at) ? undefined : at;
};
const flag = (value: unknown): boolean | undefined => (typeof value === "boolean" ? value : undefined);
/** Only an address the page may follow: never script: or data:. */
const link = (value: unknown): string | undefined => {
  const url = text(value);
  return url !== undefined && /^https?:\/\//.test(url) ? url : undefined;
};
/** Each entry that names itself; one that does not is left out. */
const list = <T>(value: unknown, parse: (fields: Fields) => T | undefined): readonly T[] | undefined =>
  Array.isArray(value) ? value.filter(isFields).flatMap((one) => parse(one) ?? []) : undefined;

const parseLane = (f: Fields): Lane | undefined => {
  const lane = text(f["lane"]);
  if (lane === undefined) return undefined;
  return { lane, machine: text(f["machine"]), about: text(f["about"]), life: text(f["life"]), next: text(f["state"]), since: time(f["since"]), ended: time(f["ended"]), landed: flag(f["landed"]) };
};
const parseAsk = (f: Fields): Ask | undefined => {
  const [id, title] = [text(f["id"]), text(f["title"])];
  return id === undefined || title === undefined ? undefined : { id, title, lane: text(f["lane"]), holds: text(f["holds"]), at: time(f["at"]) };
};
const parsePage = (f: Fields): Page | undefined => {
  const title = text(f["title"]) ?? text(f["name"]);
  return title === undefined ? undefined : { title, lane: text(f["lane"]), type: text(f["type"]), url: link(f["url"]), at: time(f["at"]), life: text(f["life"]), until: time(f["until"]) };
};
const parseTask = (f: Fields): Task | undefined => {
  const [id, title, state] = [text(f["id"]), text(f["title"]), text(f["state"])];
  if (id === undefined || title === undefined || state === undefined) return undefined;
  const on = Array.isArray(f["on"]) ? f["on"].flatMap((one) => text(one) ?? []) : [];
  return { id, title, state, on, lane: text(f["lane"]), change: text(f["change"]), area: text(f["area"]), why: text(f["why"]), since: time(f["since"]) };
};
const parseMachine = (f: Fields): Machine | undefined => {
  const name = text(f["name"]);
  return name === undefined ? undefined : { name, link: text(f["link"]), lastHeard: time(f["lastHeard"]) };
};
const parseNote = (name: string, body: string) => (f: Fields): Note | undefined => {
  const [named, said] = [text(f[name]), text(f[body])];
  return named === undefined ? undefined : { name: named, text: said ?? "", at: time(f["at"]) };
};

/** The board in `value`, or undefined when it is not one: with no fedAt the page can't say how old it is. */
export const parseBoard = (value: unknown): Board | undefined => {
  if (!isFields(value)) return undefined;
  const fedAt = time(value["fedAt"]);
  if (fedAt === undefined) return undefined;
  const crew = isFields(value["crew"]) ? value["crew"] : {};
  return {
    fedAt,
    objective: text(crew["objective"]),
    captain: text(crew["captain"]),
    machines: list(value["machines"], parseMachine),
    lanes: list(value["lanes"], parseLane),
    asks: list(value["asks"], parseAsk),
    pages: list(value["pages"], parsePage),
    docs: list(value["docs"], parseNote("name", "summary")),
    rulings: list(value["rulings"], parseNote("id", "text")),
    tasks: list(value["tasks"], parseTask),
  };
};

/** Where a lane's work stands, for the order and the end of its line. */
export type Standing = "waiting" | "working" | "queued" | "landed" | "ended";

/** The lives fleet gives a lane that has not started: held in a line, or until other lanes land. */
const NOT_STARTED: ReadonlySet<string> = new Set(["queued", "waiting"]);

/** A lane with an open ask waits on Luiz whatever else it does, even one that has not started. */
export const standingOf = (lane: Lane, asks: readonly Ask[]): Standing => {
  if (lane.ended !== undefined) return lane.landed === true ? "landed" : "ended";
  if (asks.some((ask) => ask.lane === lane.lane)) return "waiting";
  return NOT_STARTED.has(lane.life?.toLowerCase() ?? "") ? "queued" : "working";
};

const RANK: Readonly<Record<Standing, number>> = { waiting: 0, working: 1, queued: 2, landed: 3, ended: 3 };

/** Lanes that wait on Luiz, then those at work, those not started and the ended, newest first in each. */
export const ordered = (lanes: readonly Lane[], asks: readonly Ask[]): readonly Lane[] =>
  lanes.toSorted((a, b) => RANK[standingOf(a, asks)] - RANK[standingOf(b, asks)] || (b.ended ?? b.since ?? 0) - (a.ended ?? a.since ?? 0));

/** The states that end a task. One this page does not know is not among them, so its task stays in sight. */
const CLOSED: ReadonlySet<string> = new Set(["done", "split", "dropped"]);

/** The tasks still to finish, and those fleet says are closed, each in fleet's order, which is the captain's. */
export const listed = (tasks: readonly Task[]): { readonly open: readonly Task[]; readonly closed: readonly Task[] } => ({
  open: tasks.filter((task) => !CLOSED.has(task.state)),
  closed: tasks.filter((task) => CLOSED.has(task.state)),
});

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** The lanes the chart draws, and those that ended over a day ago: in an old crew they are most of them, and only a list. */
export const charted = (lanes: readonly Lane[], now: number): { readonly drawn: readonly Lane[]; readonly earlier: readonly Lane[] } => {
  const isEarlier = (lane: Lane): boolean => lane.ended !== undefined && now - lane.ended > DAY;
  return { drawn: lanes.filter((lane) => !isEarlier(lane)), earlier: lanes.filter(isEarlier) };
};

/** How far back the lines reach: to the first start or end it knows, six hours at least and two weeks at most. */
export const reachOf = (lanes: readonly Lane[], now: number): number => {
  const first = Math.min(...lanes.flatMap((lane) => lane.since ?? lane.ended ?? []), now - 6 * HOUR);
  return Math.min(now - first, 14 * DAY);
};

/** Where a moment sits, 0 at the far end and 1 at now. The root gives the last hours the room that old days don't need. */
export const placeOf = (at: number, now: number, reach: number): number => 1 - Math.sqrt(Math.min(1, Math.max(0, (now - at) / reach)));

/** The moments the axis names, each far enough from the last to be read. */
export const marksOf = (reach: number): readonly { readonly past: number; readonly says: string }[] => {
  const steps = [...[1, 3, 6, 12].map((hours) => ({ past: hours * HOUR, says: `${hours} h` })), ...[1, 2, 4, 7, 14].map((days) => ({ past: days * DAY, says: days === 1 ? "1 day" : `${days} days` }))];
  return steps
    .filter(({ past }) => past <= reach)
    .reduceRight<{ past: number; says: string }[]>((kept, step) => {
      const [here, last] = [placeOf(-step.past, 0, reach), kept.at(-1)];
      return here < 0.87 && (last === undefined || here - placeOf(-last.past, 0, reach) > 0.13) ? [...kept, step] : kept;
    }, []);
};

/** How long ago, in the largest unit that says it. */
export const ago = (at: number, now: number): string => {
  const minutes = Math.max(0, Math.round((now - at) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 48 * 60) return `${Math.round(minutes / 60)} h ago`;
  return `${Math.round(minutes / 1440)} days ago`;
};
