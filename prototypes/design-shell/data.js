// PROTOTYPE data: the Knowledge door design page (troti-cores, v1, 2026-12-05) as data, so three shells can draw it.
window.D = {
  slug: "troti-cores · design A", version: "v1", date: "2026-12-05",
  title: "One door to the graph: Postgres answers, Neo4j is a copy on trial",
  lead: "Every graph read goes through one module that picks the store per question. The record (Postgres) answers everything it can, which the id-level check shows is everything that is current. Neo4j is fed one way, from the case pass, and keeps only <code>cypher</code> and <code>ask</code> until a 3,000-case bench says whether it stays. No id changes here; that is design B.",
  settled: [
    "Test first: nothing is switched off; path, cypher and ask keep working until the bench decides (your words, m56596).",
    "A price near today's US$65.70 a month is fine if Neo4j earns it: \"it's about value per dolar\".",
    "The bench may copy the production graph to a throwaway Neon branch and Aura instance, deleted after the run (m56609)."
  ],
  seams: [
    { id: "store", q: "What picks the store", pick: "A checked-in table, operation → store",
      why: "A store change should go through review and parity tests, not a switch.",
      risk: "A wrong row ships in a deploy; it shows in the diff and the tests.",
      cols: ["Build", "Change, rollback", "Seen by", "Failure"],
      options: [
        { label: "A checked-in table, operation → store", pick: true, cells: ["one file in the door", "a deploy; revert the line", "<code>knowledge.read</code> store field", "a wrong row shows in the diff and the tests"] },
        { label: "A firm setting (agent-tool-settings)", cells: ["a setting with bounds", "no deploy", "its change record", "a person flips a store with no parity check"] },
        { label: "A per-call flag", cells: ["a parameter on every operation", "each caller", "callers", "callers pick stores again: today's problem"] } ] },
    { id: "feed", q: "How the copy is fed", pick: "The case pass draws it; owed until its version matches",
      why: "It is the Casos copy's mechanism (whole case, keyed by pass) and needs no new kind of table.",
      risk: "Minutes of staleness after a content change; a failed draw stays owed and retries.",
      cols: ["Build", "Freshness", "Failure", "Cost"],
      options: [
        { label: "Case pass draws it; owed while its version ≠ the record's; nightly check redraws every stale case", pick: true, cells: ["delete the per-document writes; widen the nightly check from 3 rebuilds to all", "minutes", "a failed draw stays owed and is retried", "fewer writes than today"] },
        { label: "An owed-row table in the record's transaction, drained with retry", cells: ["a new table, a drainer, a parity check", "seconds", "retried per row", "a third copy mechanism"] },
        { label: "Keep inline writes, add retries", cells: ["retry wrappers in six modules", "seconds", "still no owed record", "today's drift, slower"] } ] },
    { id: "mapa", q: "Mapa reads in Postgres", pick: "Port graph-read's statements one-for-one",
      why: "Each statement answers in under 1 ms of server time beside the Worker; the fan-out matters less once the trip to Virginia is gone.",
      risk: "Low: a parity test on three cases per statement.",
      cols: ["Build", "Screens change?", "Risk"],
      options: [
        { label: "Port graph-read's statements one-for-one to SQL behind the door", pick: true, cells: ["about 11 statements, same answer shapes", "no", "low; parity test on three cases"] },
        { label: "One Ficha route (person and every tie in one answer)", cells: ["a new route and a Ficha rewrite", "yes", "larger; better for the Ficha's fan-out"] },
        { label: "Read the Casos synced copy in the browser", cells: ["new Electric shapes", "yes", "access is per case; the shape is firm-wide"] } ] },
    { id: "bench", q: "Where the bench's 3,000 cases come from", pick: "The 350 real cases copied to ~3,000",
      why: "Real shapes and real hubs; identified things (CPF, CNPJ, CAR) kept so hubs grow across cases.",
      risk: "A Neon branch and an Aura instance for a few days, deleted after the run.",
      cols: ["Realism", "Effort"],
      options: [
        { label: "The 350 production cases copied with new case codes until ~3,000", pick: true, cells: ["real shapes and real hubs", "one loader for both stores"] },
        { label: "A synthetic generator", cells: ["only as good as its model", "a model of our graphs first"] },
        { label: "Wait for real growth", cells: ["exact", "months"] } ] }
  ],
  door: {
    code: "const k = knowledge(request)   // tenant + person bound\n\nawait k.party(case, ref)\nawait k.timeline(case, ref)\nawait k.neighbours(case, ref, { depth })\nawait k.between(case, a, b, { hops: 4 })\nawait k.path(case, a, b, { hops: 4 })\nawait k.elsewhere(ref)          // canSee first\nawait k.node(case, id)\nawait k.caseIndex(case)\nawait k.clientCrossings(client)\nawait k.query(scope, text)      // Cypher today\nawait k.ask(case, question)",
    text: [
      "A caller names the question, never the store. One table inside says which store answers each operation; a change of store is a one-line change of that table, and the bench flips it per arm.",
      "Every read writes one <code>knowledge.read</code> line (operation, store, ms, rows, tenant).",
      "A lint refuses Cypher and graph SQL outside the door and the two record writers. Today's 30 files with SQL and 14 with Cypher go on a list that only shrinks."
    ]
  },
  ops: { cols: ["Operation", "Today", "Design A", "Calls, 30 days"], rows: [
    ["party, timeline", "Postgres for claude.ai, Neo4j for Hermes", "Postgres", "51 / 35"],
    ["nodes, neighbours", "Postgres plus Neo4j edges", "Postgres, with derived edges", "5 / 2"],
    ["path", "Neo4j only; refused without it", "Postgres", "1"],
    ["between, elsewhere", "Neo4j only", "Postgres", "9 / 21"],
    ["Mapa node, link, whole case, explorer", "Neo4j only", "Postgres", "not logged"],
    ["client crossings, merge check", "Neo4j only", "Postgres", "12 / per merge"],
    ["cypher", "Neo4j", "Neo4j until the bench", "60"],
    ["ask", "Neo4j", "Neo4j until the bench; SQL arm tested", "9 + 7"] ] },
  proof: { finding: "Neo4j holds nothing current that Postgres lacks: what only it holds is about 1% and old.",
    cols: ["Layer (PG / Neo4j / only Neo4j)", "CA1014", "CA1119", "CA1118"], rows: [
    ["Subjects", "15,403 / 15,403 / 0", "132 / 132 / 0", "48 / 48 / 0"],
    ["Things", "17,392 / 13,812 / 157", "341 / 301 / 0", "81 / 81 / 0"],
    ["Mentions", "41,524 / 37,083 / 221", "351 / 345 / 0", "88 / 88 / 0"],
    ["Links (ASSERTS)", "7,379 / 7,477 / 124", "84 / 84 / 0", "29 / 29 / 0"],
    ["Derived links", "24 / 24 / 0", "17 / 28 / 12", "0"] ] },
  failures: [
    ["Hermes and claude.ai answer \"who is this party\" from different copies", "Both call the door; the table says Postgres. Piece 1 fixes it before the door exists."],
    ["~17,600 things missing in Neo4j; 86 failed writes in 30 days", "No reader depends on the copy for those answers; the copy is drawn whole and owed."],
    ["Person view 1.0 to 2.3 s; a Ficha ~210 statements", "Same reads in Postgres beside the Worker: 0.08 to 0.9 ms each (measured 2026-12-03)."],
    ["A hub runs Neo4j out of memory at depth 1", "Neighbours read Postgres only, derived edges included."],
    ["CA1014 drawn whole hit HTTP 408", "The draw keeps its chunks; a failure leaves the case owed."] ],
  observe: [
    ["The door", "<code>knowledge.read</code> to Axiom", "p95 over 1 s for an hour, or errors over 5%"],
    ["The copy's feed", "<code>knowledge.copy</code>; nightly owed count", "a case owed over 6 h"],
    ["Parity", "nightly id-level check, <code>projection.drift</code>", "any only-in-Neo4j row in a matched case"],
    ["The bench", "bench runs with their jj revision", "n/a"] ],
  pieces: [
    { n: 1, slug: "knowledge-hermes-rows", done: "Hermes party and timeline answered by Postgres", waits: [], now: true },
    { n: 2, slug: "knowledge-door", done: "every read through the door; the lint refuses new graph SQL", waits: [1] },
    { n: 3, slug: "knowledge-record-reads", done: "each read switched after a parity test on three cases", waits: [2] },
    { n: 4, slug: "knowledge-copy-feed", done: "no inline Neo4j write left; the alert live", waits: [2] },
    { n: 5, slug: "knowledge-bench", done: "one EXPERIMENTS row with your verdict: keep or delete Neo4j", waits: [3, 4] } ],
  later: "Design B: the object model (a kinds register, ids and keys per kind, forwarding to the Diretório profile) and the Knowledge schema with the tenant in every key."
};

// The model, drawn once: today above, design A below. Colours come from --rec and --copy.
window.FIG = {
  today: `<svg viewBox="0 0 960 250" role="img" aria-label="Today: callers each pick a store">
<text x="10" y="18" class="t">Today</text>
<rect class="box" x="10" y="30" width="170" height="36" rx="5"/><text x="20" y="53">Casos screens</text>
<rect class="box" x="10" y="80" width="170" height="36" rx="5"/><text x="20" y="103">Hermes</text>
<rect class="box" x="10" y="130" width="170" height="36" rx="5"/><text x="20" y="153">claude.ai (MCP)</text>
<rect class="box" x="10" y="180" width="170" height="36" rx="5"/><text x="20" y="203">Pipeline writers</text>
<rect class="box rec" x="640" y="40" width="300" height="64" rx="6"/><text x="655" y="66" class="t">Postgres (the record)</text><text x="655" y="88" class="m">graph_nodes, subjects, derived_*, facts</text>
<rect class="box copy" x="640" y="150" width="300" height="64" rx="6"/><text x="655" y="176" class="t">Neo4j (Aura, us-east-1)</text><text x="655" y="198" class="m">a copy that drifted; ~1% stale rows</text>
<path d="M180,48 C400,48 400,170 638,170" class="ln copy"/><text x="290" y="42" class="m">node, link, explorer: Neo4j only</text>
<path d="M180,98 C420,98 420,180 638,180" class="ln copy"/><text x="250" y="92" class="m">party, timeline: Neo4j</text>
<path d="M180,148 C420,148 420,80 638,80" class="ln rec"/><text x="250" y="142" class="m">party, timeline: Postgres</text>
<path d="M180,198 C420,198 420,95 638,95" class="ln rec"/>
<path d="M180,200 L638,205" class="ln copy" stroke-dasharray="5 4"/><text x="260" y="234" class="m">also writes Neo4j inline, no retry: 86 failed writes in 30 days</text>
</svg>`,
  a: `<svg viewBox="0 0 960 250" role="img" aria-label="Design A: every caller goes through the Knowledge door">
<text x="10" y="18" class="t">Design A</text>
<rect class="box" x="10" y="30" width="170" height="36" rx="5"/><text x="20" y="53">Casos screens</text>
<rect class="box" x="10" y="80" width="170" height="36" rx="5"/><text x="20" y="103">Hermes</text>
<rect class="box" x="10" y="130" width="170" height="36" rx="5"/><text x="20" y="153">claude.ai (MCP)</text>
<rect class="box" x="10" y="180" width="170" height="36" rx="5"/><text x="20" y="203">Pipeline writers</text>
<rect class="box door" x="300" y="30" width="200" height="136" rx="6"/>
<text x="315" y="55" class="t">Knowledge door</text><text x="315" y="78" class="m">one table: operation → store</text><text x="315" y="98" class="m">logs knowledge.read</text><text x="315" y="118" class="m">lint: no graph SQL or</text><text x="315" y="134" class="m">Cypher outside it</text>
<path d="M180,48 L298,60" class="ln"/><path d="M180,98 L298,98" class="ln"/><path d="M180,148 L298,140" class="ln"/>
<rect class="box rec" x="640" y="40" width="300" height="64" rx="6"/><text x="655" y="66" class="t">Postgres (the record)</text><text x="655" y="88" class="m">answers every operation but two</text>
<rect class="box copy" x="640" y="150" width="300" height="64" rx="6"/><text x="655" y="176" class="t">Neo4j (the copy, on trial)</text><text x="655" y="198" class="m">cypher, ask; bench arms</text>
<path d="M500,72 L638,72" class="ln rec" stroke-width="3"/><text x="515" y="64" class="m">all reads</text>
<path d="M500,140 C570,140 570,175 638,175" class="ln copy"/><text x="515" y="160" class="m">cypher, ask</text>
<path d="M180,200 C420,225 420,100 638,100" class="ln rec"/><text x="200" y="240" class="m">record write only (one transaction, as today)</text>
<path d="M880,104 L880,148" class="ln copy" stroke-dasharray="5 4"/><text x="760" y="128" class="m">case pass draws it</text>
</svg>`
};
