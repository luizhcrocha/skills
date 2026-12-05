// Fills tstack's new page-shell.html with the Knowledge door design (troti-cores v1), to prove the shell, its kit
// and check-page.mjs on a real page. node build.mjs SHELL OUT
import { readFileSync, writeFileSync } from "node:fs";
import { render } from "/home/luizrocha/.local/state/tstack/pele/node_modules/pele/dist/pele.js";
import vm from "node:vm";
const [shellPath, outPath] = process.argv.slice(2);
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(readFileSync(new URL("../data.js", import.meta.url), "utf8"), ctx);
const D = ctx.window.D;
const opts = { limit: 1_000_000, outputLimit: 8_000_000, maxEdges: 10_000 };
const svg = async (src) => (await render(src, opts)).svg;

const today = await svg(`flowchart LR
  S[Casos screens] --> N[(Neo4j)]
  H[Hermes] -->|party: Neo4j| N
  C[claude.ai] -->|party: Postgres| P[(Postgres)]
  W[Pipeline writers] --> P
  W -.->|inline, no retry| N`);
const design = await svg(`flowchart LR
  S[Casos screens] --> K[Knowledge door]
  H[Hermes] --> K
  C[claude.ai] --> K
  K -->|all reads| P[(Postgres, the record)]
  K -->|cypher, ask| N[(Neo4j, the copy)]
  P -.->|case pass draws it| N`);
const life = await svg(`stateDiagram-v2
  [*] --> Current
  Current --> Owed: content changes
  Owed --> Drawing: case pass or nightly check
  Drawing --> Current: draw succeeds
  Drawing --> Owed: draw fails`);
const machine = {
  start: "Current",
  say: { Current: "cypher and ask read the same as the record.", Owed: "cypher and ask read an older copy; every other read is Postgres and current. Owed over 6 h alerts.", Drawing: "the case pass is redrawing the whole case." },
  events: [
    { label: "Content changes in the record", from: "Current", to: "Owed", edge: "edge1" },
    { label: "Case pass or nightly check draws it", from: "Owed", to: "Drawing", edge: "edge2" },
    { label: "Draw succeeds", from: "Drawing", to: "Current", edge: "edge3" },
    { label: "Draw fails (HTTP 408)", from: "Drawing", to: "Owed", edge: "edge4" } ],
  replays: [{ label: "Replay CA1014's HTTP 408", events: ["Content changes in the record", "Case pass or nightly check draws it", "Draw fails (HTTP 408)", "Case pass or nightly check draws it", "Draw succeeds"] }]
};
const table = (cols, rows, pick) => `<div class="wide"><table><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr>${rows.map((r, i) => `<tr${pick?.(i) ? ' class="pick"' : ""}>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
const page = {
  slug: "knowledge-door", version: 1, date: D.date,
  title: "One door to the graph: Postgres answers, Neo4j is a copy",
  ask: "I need a yes on four picks; piece 1 can land now as a fix under your rule of 2026-11-18.",
  changed: [],
  seams: [
    { id: "seam-store", question: "What picks the store", pick: "A checked-in table, operation to store", why: "A store change goes through review and parity tests, not a switch.", risk: "A wrong row ships; the diff and the tests show it." },
    { id: "seam-feed", question: "How the copy is fed", pick: "The case pass draws it; owed until it matches", why: "It is the Casos copy's mechanism and needs no new kind of table.", risk: "Minutes stale after a change; a failed draw stays owed." },
    { id: "seam-mapa", question: "Mapa reads in Postgres", pick: "Port graph-read's statements one for one", why: "Each answers in under 1 ms beside the Worker, so the fan-out stops mattering.", risk: "Low: a parity test on three cases per statement." },
    { id: "seam-bench", question: "Where the bench's 3,000 cases come from", pick: "The 350 real cases copied to about 3,000", why: "Real shapes and real hubs, with identified things kept so hubs grow.", risk: "A Neon branch and an Aura instance for a few days." } ]
};
let html = readFileSync(shellPath, "utf8");
html = html.replace(/<!--\nDesign page shell[\s\S]*?-->\n/, "");
html = html.replace(/<!-- Below here the page is yours[\s\S]*?-->/, "");
html = html.replace(/<script type="application\/json" id="page">[\s\S]*?<\/script>/, `<script type="application/json" id="page">\n${JSON.stringify(page, null, 2)}\n</script>`);
html = html.replace("<title>SLUG design</title>", `<title>${D.slug} design</title>`);
html = html.replace(/<div class="frame" data-caption="Today[^"]*">.*?<\/div>\s*<div class="frame" data-caption="The design[^"]*">.*?<\/div>/s,
  `<div class="frame" data-caption="Today each caller picks a store, so Hermes and claude.ai answer one question from different copies.">${today}</div>
      <div class="frame" data-caption="Design A: one door picks the store; Neo4j becomes a copy with one writer, the case pass.">${design}</div>`);
const seamPart = (s, i) => { const d = D.seams[i];
  return `<details id="${s.id}"><summary><b>${s.question}</b>: ${s.pick}.</summary>${table(["Option", ...d.cols], d.options.map(o => [o.label, ...o.cells]), j => d.options[j].pick)}</details>`; };
html = html.replace("</section>\n  \n</main>", `</section>
  <section id="life" data-nav="The copy's life">
    <h2>The copy's life, for one case</h2>
    <figure class="machine"><div class="chart">${life}</div><script type="application/json">${JSON.stringify(machine)}</script></figure>
  </section>
  <section id="seams" data-nav="The seams">
    <h2>The seams</h2>
    ${page.seams.map(seamPart).join("\n    ")}
  </section>
  <details id="proof" data-nav="Proof"><summary><b>Proof</b>: ${D.proof.finding}</summary>${table(["Failure", "Through design A"], D.failures)}</details>
  <details id="obs" data-nav="Observability"><summary><b>Observability</b>: one log line per read, a nightly parity check, three alerts.</summary>${table(["Piece that runs", "Signal", "Alert"], D.observe)}</details>
</main>`);
writeFileSync(outPath, html);
