/** Draws a scene: places on a ground, and the routes between them. The same scene draws large and as an inset. */

import { esc } from "./html.ts";

/** A place a route can start or end at. x and y run 0 to 1 across the drawing. */
export type Place = {
  readonly x: number;
  readonly y: number;
  readonly name: string;
  readonly glyph: string;
  /** On land its name stands upright; afloat it slants, as on a sea chart. */
  readonly on?: "land" | "water";
  /** Where its name goes when there is room. */
  readonly label?: "above" | "below" | "side";
  /** Drawn even when no route reaches it. */
  readonly always?: boolean;
};

/** What moves from one place to another. */
export type Route = {
  readonly from: string;
  readonly to: string;
  readonly says: string;
  readonly bend?: number;
  readonly dashed?: boolean;
};

/** A picture options are drawn on. */
export type Scene = {
  readonly places: Readonly<Record<string, Place>>;
  /** Closed outlines, points 0 to 1; they may run past the edge. */
  readonly land?: readonly (readonly (readonly [number, number])[])[];
  /** Routes that are there whatever the reader picks. */
  readonly routes: readonly Route[];
  /** What an option's small drawing shows: only what the option adds (the default), or the whole scene. */
  readonly insets?: "added" | "whole";
};

/** Glyphs a scene can name, about 24 units wide around 0,0, drawn in currentColor. A page may add its own. */
export const GLYPHS: Readonly<Record<string, string>> = {
  town: '<circle r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><circle r="2.6" fill="currentColor"/>',
  ship: '<path d="M-15 0-6-6H11q3 6 0 12H-6Z" fill="var(--sea)" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M2-3h5v6H2Z" fill="currentColor"/>',
  gate: '<path d="M-9 9V-3a9 9 0 0 1 18 0V9M-13 9H13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="3" cy="2" r="1.6" fill="currentColor"/>',
  sheet: '<path d="M-10-13H5l6 6V13H-10Z" fill="var(--sea)" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M5-13v6h6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M-6-4H2V3H-6Z" fill="currentColor"/><path d="M-6 8H7" stroke="currentColor" stroke-width="1.5"/>',
  note: '<path d="M-10-13H10V13H-10Z" fill="var(--sea)" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2.5"/><path d="M-6-7H6M-6-2H6M-6 3H6M-6 8H1" stroke="currentColor" stroke-width="1.3"/>',
  board: '<path d="M-15-11H15V11H-15Z" fill="var(--sea)" stroke="currentColor" stroke-width="1.7"/><path d="M-11-7h6v5h-6ZM-3-7h6v5h-6ZM5-7h6v5H5ZM-11 2h6v5h-6Z" fill="currentColor"/><path d="M-2.5 2.5h5v4h-5ZM5.5 2.5h5v4h-5Z" fill="none" stroke="currentColor"/>',
  store: '<path d="M-12-8c0-6 24-6 24 0V8c0 6-24 6-24 0Z" fill="var(--sea)" stroke="currentColor" stroke-width="1.7"/><path d="M-12-8c0 6 24 6 24 0M-12 0c0 6 24 6 24 0" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  wheel: '<circle r="7.5" fill="var(--sea)" stroke="currentColor" stroke-width="1.7"/><path d="M0-12V12M-12 0H12M-8.5-8.5 8.5 8.5M-8.5 8.5 8.5-8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  clock: '<circle r="11" fill="var(--sea)" stroke="currentColor" stroke-width="1.7"/><path d="M0-6V0L5 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  buoy: '<path d="M-7 8-3-9H3L7 8Z" fill="currentColor"/><path d="M-12 9q6 4 12 0t12 0" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cy="-12" r="2.5" fill="currentColor"/>',
  anchor: '<circle cy="-10" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M0-7V11M-6-3H6M-10 3q1 8 10 8t10-8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
};

type Point = readonly [number, number];
type Box = readonly [left: number, top: number, right: number, bottom: number];
type Anchor = "start" | "middle" | "end";
type Spot = { readonly x: number; readonly y: number; readonly anchor: Anchor };

/** How large a drawing is, and its lettering. */
export type Size = {
  readonly name: "main" | "inset";
  readonly width: number;
  readonly height: number;
  readonly scale: number;
  readonly saysSize: number;
  readonly nameSize: number;
};

/** The page's chart. */
export const MAIN: Size = { name: "main", width: 860, height: 350, scale: 1.12, saysSize: 13.5, nameSize: 18 };
/** The chart on a phone: drawn for its width, so that its names stay readable. */
export const PHONE: Size = { name: "main", width: 358, height: 300, scale: 0.9, saysSize: 12.5, nameSize: 15 };
/** An option's card. */
export const INSET: Size = { name: "inset", width: 300, height: 168, scale: 0.72, saysSize: 11.5, nameSize: 13 };

const n = (value: number): string => value.toFixed(1);

const outline = (points: readonly Point[], size: Size): string => {
  const at = (index: number): Point => {
    const point = points[(index + points.length) % points.length] ?? [0, 0];
    return [point[0] * size.width, point[1] * size.height];
  };
  const curves = points.map((_, index) => {
    const [before, from, to, after] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
    const c1 = [from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6];
    const c2 = [to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6];
    return `C${[...c1, ...c2, ...to].map(n).join(",")}`;
  });
  return `M${at(0).map(n).join(",")}${curves.join("")}Z`;
};

const ground = (scene: Scene, size: Size): string => {
  const shapes = (scene.land ?? []).map((points) => outline(points, size));
  const ring = (width: number, color: string) =>
    shapes.map((d) => `<path d="${d}" fill="${color}" stroke="${color}" stroke-width="${n(width * size.width)}" stroke-linejoin="round"/>`).join("");
  const land = shapes.map((d) => `<path d="${d}" fill="var(--land)" stroke="var(--coast)" stroke-width="1.3"/>`).join("");
  return `<rect width="${size.width}" height="${size.height}" fill="var(--sea)"/>${ring(0.115, "var(--shoal-2)")}${ring(0.055, "var(--shoal)")}${land}`;
};

type Drawn = { readonly svg: string; readonly at: (t: number) => Point; readonly says: string; readonly lit: boolean };

const draw = (scene: Scene, route: Route, lit: boolean, size: Size): Drawn | undefined => {
  const from = scene.places[route.from];
  const to = scene.places[route.to];
  if (from === undefined || to === undefined) return undefined;
  const [x1, y1, x2, y2] = [from.x * size.width, from.y * size.height, to.x * size.width, to.y * size.height];
  const bend = route.bend ?? 0;
  const mid: Point = [(x1 + x2) / 2 + (y1 - y2) * bend, (y1 + y2) / 2 + (x2 - x1) * bend];
  const toward = (x: number, y: number, by: number): Point => {
    const length = Math.hypot(mid[0] - x, mid[1] - y) || 1;
    return [x + ((mid[0] - x) / length) * by, y + ((mid[1] - y) / length) * by];
  };
  const { scale } = size;
  const start = toward(x1, y1, 21 * scale);
  const end = toward(x2, y2, 24 * scale);
  const angle = (Math.atan2(end[1] - mid[1], end[0] - mid[0]) * 180) / Math.PI;
  const width = lit ? 3 * Math.max(scale, 0.8) : 1.8 * scale;
  const line = route.dashed ? `stroke-dasharray="${n(2 * scale)} ${n(7 * scale)}"` : 'class="run" pathLength="1"';
  const head = `M${n(5 * scale)} 0L${n(-6 * scale)} ${n(-5.5 * scale)}L${n(-3 * scale)} 0L${n(-6 * scale)} ${n(5.5 * scale)}Z`;
  return {
    says: route.says,
    lit,
    at: (t) => {
      const [a, b, c] = [(1 - t) * (1 - t), 2 * (1 - t) * t, t * t];
      return [a * start[0] + b * mid[0] + c * end[0], a * start[1] + b * mid[1] + c * end[1]];
    },
    svg: `<g class="route ${lit ? "lit" : "calm"}${route.dashed ? " dashed" : ""}"><path ${line} d="M${start.map(n).join(" ")}Q${mid.map(n).join(" ")} ${end.map(n).join(" ")}" fill="none" stroke="currentColor" stroke-width="${n(width)}" stroke-linecap="round"/><path d="${head}" transform="translate(${end.map(n).join(" ")}) rotate(${n(angle)})" fill="currentColor"/></g>`,
  };
};

/** Every word finds its own free spot: place names first, then what each route says, lit ones ahead. */
const letter = (places: readonly Place[], routes: readonly (Drawn & { readonly tell: boolean })[], size: Size): string => {
  const { width, height, scale } = size;
  const taken: Box[] = places.map((place) => {
    const [x, y] = [place.x * width, place.y * height];
    return [x - 14 * scale, y - 13 * scale, x + 14 * scale, y + 13 * scale];
  });
  const line = routes.flatMap((route) => Array.from({ length: 25 }, (_, index) => route.at(index / 24)));
  const cost = ([left, top, right, bottom]: Box): number => {
    let sum = 60 * (Math.max(0, 4 - left) + Math.max(0, right - width + 4) + Math.max(0, 4 - top) + Math.max(0, bottom - height + 4));
    for (const [l, t, r, b] of taken) {
      const [across, down] = [Math.min(right, r) - Math.max(left, l), Math.min(bottom, b) - Math.max(top, t)];
      if (across > 0 && down > 0) sum += 40 + across * down;
    }
    for (const [x, y] of line) if (x > left && x < right && y > top && y < bottom) sum += 14;
    return sum;
  };
  const put = (text: string, fontSize: number, perChar: number, spots: readonly Spot[], attributes: string): string => {
    const textWidth = text.length * fontSize * perChar;
    const boxed = spots.map((spot, index) => {
      const left = spot.anchor === "start" ? spot.x : spot.anchor === "end" ? spot.x - textWidth : spot.x - textWidth / 2;
      const box: Box = [left, spot.y - fontSize * 0.8, left + textWidth, spot.y + fontSize * 0.25];
      return { spot, box, cost: cost(box) + index * 2.5 };
    });
    const best = boxed.toSorted((a, b) => a.cost - b.cost)[0];
    if (best === undefined || text === "") return "";
    taken.push(best.box);
    return `<text x="${n(best.spot.x)}" y="${n(best.spot.y)}" font-size="${fontSize}" text-anchor="${best.spot.anchor}" ${attributes}>${esc(text)}</text>`;
  };
  const names = places.map((place) => {
    const [x, y, f] = [place.x * width, place.y * height, size.nameSize];
    const above: Spot = { x, y: y - 15 * scale - f * 0.15, anchor: "middle" };
    const below: Spot = { x, y: y + 18 * scale + f * 0.7, anchor: "middle" };
    const right: Spot = { x: x + 18 * scale, y: y + f * 0.33, anchor: "start" };
    const left: Spot = { x: x - 18 * scale, y: y + f * 0.33, anchor: "end" };
    const spots = { above: [above, below, right, left], below: [below, above, right, left], side: [right, left, below, above] }[place.label ?? "above"];
    const land = place.on === "land";
    return put(place.name, f, 0.47, spots, `class="${land ? "onland" : "afloat"}" font-weight="${land ? 600 : 500}" stroke-width="${n(f * 0.28)}"`);
  });
  const says = routes
    .filter((route) => route.tell)
    .toSorted((a, b) => Number(b.lit) - Number(a.lit))
    .map((route) => {
      const f = size.saysSize;
      const spots = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74].flatMap((t): Spot[] => {
        const [[x, y], [ax, ay], [bx, by]] = [route.at(t), route.at(t - 0.02), route.at(t + 0.02)];
        const length = Math.hypot(bx - ax, by - ay) || 1;
        return [1, -1].map((side) => {
          const [nx, ny] = [(-(by - ay) / length) * side, ((bx - ax) / length) * side];
          const gap = 7 * scale + 3;
          const drop = ny > 0.35 ? f * 0.75 : ny < -0.35 ? -1 : f * 0.3;
          return { x: x + nx * gap, y: y + ny * gap + drop, anchor: nx > 0.35 ? "start" : nx < -0.35 ? "end" : "middle" };
        });
      });
      return put(route.says, f, 0.55, spots, `class="says${route.lit ? " lit" : ""}" stroke-width="${n(f * 0.4)}"`);
    });
  return [...names, ...says].join("");
};

/** The two routes join the same places, in the same direction. */
export const sameRoute = (a: Route, b: Route): boolean => a.from === b.from && a.to === b.to;

/**
 * The scene as an SVG. `lit` routes are what the option adds; `calm` ones are the rest, their words shown only for
 * the scene's own routes. `always` are places shown even with no route at them.
 */
export const drawScene = (
  scene: Scene,
  routes: { readonly lit: readonly Route[]; readonly calm: readonly Route[] },
  size: Size,
  glyphs: Readonly<Record<string, string>> = {},
): string => {
  const calm = routes.calm.filter((route, index) => !routes.lit.some((lit) => sameRoute(lit, route)) && routes.calm.findIndex((other) => sameRoute(other, route)) === index);
  const drawn = [
    ...calm.map((route) => ({ route, lit: false })),
    ...routes.lit.map((route) => ({ route, lit: true })),
  ].flatMap(({ route, lit }) => {
    const one = draw(scene, route, lit, size);
    return one === undefined ? [] : [{ ...one, tell: lit || (size.name === "main" && scene.routes.some((base) => sameRoute(base, route))) }];
  });
  const ends = new Set(routes.lit.flatMap((route) => [route.from, route.to]));
  const used = new Set([...calm.flatMap((route) => [route.from, route.to]), ...ends]);
  const shown = Object.entries(scene.places).filter(([id, place]) => used.has(id) || place.always === true);
  const marks = shown.map(([id, place]) => {
    const lit = ends.has(id) && place.on !== "land";
    return `<g transform="translate(${n(place.x * size.width)} ${n(place.y * size.height)}) scale(${size.scale})"${lit ? ' class="lit"' : ""}>${glyphs[place.glyph] ?? GLYPHS[place.glyph] ?? GLYPHS["town"]}</g>`;
  });
  const name = (id: string) => scene.places[id]?.name ?? id;
  const told = routes.lit.map((route) => `${name(route.from)} to ${name(route.to)}: ${route.says}`).join("; ");
  const words = letter(shown.map(([, place]) => place), drawn, size);
  return `<svg class="${size.name}" viewBox="0 0 ${size.width} ${size.height}" role="img" aria-label="${esc(told)}">${ground(scene, size)}${drawn.map((one) => one.svg).join("")}${marks.join("")}${words}</svg>`;
};

/** The routes that name a place the scene lacks. */
export const lostRoutes = (scene: Scene, routes: readonly Route[]): readonly string[] =>
  routes.flatMap((route) => [route.from, route.to].filter((id) => scene.places[id] === undefined));
