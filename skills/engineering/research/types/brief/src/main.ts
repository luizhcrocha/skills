/** Puts a research brief on screen. The open claim is the address's hash, so a link can point at one. */

import { byId, esc, rich } from "../../../../designer/page-kit/html.ts";
import { type Section, type Stamp, faultBand, reading, stamped } from "../../../../designer/page-kit/reading.ts";
import type { Scene } from "../../../../designer/page-kit/scene.ts";

type Source = { readonly name: string; readonly kind: "first" | "second"; readonly stands: "for" | "against"; readonly says: string; readonly url?: string };
type Claim = {
  readonly id: string;
  readonly name: string;
  readonly says: string;
  readonly verdict: "holds" | "partly" | "open";
  readonly but?: string;
  readonly sources: readonly Source[];
};
type Content = {
  readonly title: string;
  readonly question: string;
  readonly answer: string;
  readonly claims: readonly [Claim, ...Claim[]];
  readonly missing: readonly string[];
  readonly scenes?: Readonly<Record<string, Scene>>;
  readonly glyphs?: Readonly<Record<string, string>>;
  readonly reading?: readonly Section[];
  readonly page?: Stamp;
};

// SAFETY: fleet page checked the content against this type's schema before it filled the shell.
const content = JSON.parse(byId("content").textContent ?? "") as Content;
const { claims } = content;

const VERDICTS = { holds: ["holds", "This holds."], partly: ["holds in part", "This holds in part."], open: ["still open", "This is still open."] } as const;

/** A source as a mark: full when it owns the fact, hollow when it reports it, crossed when it speaks against. */
const mark = ({ kind, stands }: Pick<Source, "kind" | "stands">): string =>
  stands === "against"
    ? '<svg class="against" width="16" height="16" viewBox="-8 -8 16 16" aria-hidden="true"><circle r="7" fill="var(--sea)"/><path d="M-5-5 5 5M-5 5 5-5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
    : `<svg width="16" height="16" viewBox="-8 -8 16 16" aria-hidden="true"><circle r="6" fill="${kind === "first" ? "currentColor" : "var(--sea)"}" stroke="currentColor" stroke-width="2"/></svg>`;

const LEAD = '<svg width="16" height="24" viewBox="-8 0 16 24" aria-hidden="true"><path d="M-3 0H3L6 20Q0 25-6 20Z" fill="currentColor"/></svg>';

const support = ({ sources }: Claim): string => {
  const [firsthand, against] = [sources.filter((s) => s.kind === "first").length, sources.filter((s) => s.stands === "against").length];
  return `${sources.length} ${sources.length === 1 ? "source" : "sources"}, ${firsthand} first-hand${against > 0 ? `, ${against} against` : ""}`;
};

const deepest = Math.max(...claims.map((claim) => claim.sources.length));
const firstHandFirst = (sources: readonly Source[]) => sources.toSorted((a, b) => Number(a.kind === "second") - Number(b.kind === "second"));
const standing = (claim: Claim, stands: Source["stands"]) => firstHandFirst(claim.sources.filter((source) => source.stands === stands));
const marks = (sources: readonly Source[]): string => sources.map((source) => `<span class="mark">${mark(source)}</span>`).join("");

/** A claim's line: the sources for it hang above the lead, and those against lie apart at the far end, so they never lengthen it. */
const drop = (claim: Claim): string => `<span class="drop">${marks(standing(claim, "for"))}<span class="lead">${LEAD}</span><span class="counter">${marks(standing(claim, "against"))}</span></span>`;

const drawClaim = (): void => {
  const claim = claims.find(({ id }) => id === location.hash.slice(1)) ?? claims[0];
  for (const line of document.querySelectorAll<HTMLElement>(".line")) line.setAttribute("aria-current", String(line.dataset["id"] === claim.id));
  byId("claim").innerHTML = `<div><h2>${esc(claim.name)}</h2><p class="says">${rich(claim.says)}</p><p class="verdict" data-verdict="${claim.verdict}"><b>${VERDICTS[claim.verdict][1]}</b>${claim.but ? ` ${rich(claim.but)}` : ""}</p></div><ul class="sources">${[...standing(claim, "for"), ...standing(claim, "against")]
    .map((s) => `<li>${mark(s)}<span><b>${s.url ? `<a href="${esc(s.url)}">${esc(s.name)}</a>` : esc(s.name)}</b>${s.stands === "against" ? ", against" : ""}${s.kind === "second" ? ", second-hand" : ""}</span><p>${rich(s.says)}</p></li>`)
    .join("")}</ul>`;
};

document.title = content.title;
byId("question").textContent = content.question;
byId("title").textContent = content.title;
byId("answer").innerHTML = rich(content.answer);
byId("lines").style.setProperty("--deep", String(deepest));
byId("lines").innerHTML = claims
  .map((claim) => `<a class="line" href="#${esc(claim.id)}" data-id="${esc(claim.id)}" aria-label="${esc(claim.name)} ${VERDICTS[claim.verdict][0]}, ${support(claim)}"><span class="name"><span>${esc(claim.name)}</span> <small data-verdict="${claim.verdict}">${VERDICTS[claim.verdict][0]}</small></span>${drop(claim)}</a>`)
  .join("");
byId("key").innerHTML = `<span>${mark({ kind: "first", stands: "for" })}first-hand source</span><span>${mark({ kind: "second", stands: "for" })}second-hand</span><span>${mark({ kind: "first", stands: "against" })}against the claim</span>`;
byId("missing").innerHTML = content.missing.map((one) => `<li>${rich(one)}</li>`).join("");
byId("reading").innerHTML = reading(content.reading ?? [], content.scenes ?? {}, content.glyphs ?? {});
byId("stamp").textContent = stamped(content.page);
const twins = claims.filter((claim, i) => claims.findIndex(({ id }) => id === claim.id) !== i);
document.body.insertAdjacentHTML("afterbegin", faultBand(twins.map(({ id }) => `${id}: two claims share this id`)));
drawClaim();
addEventListener("hashchange", () => {
  drawClaim();
  byId("claim").scrollIntoView({ block: "nearest" });
});
