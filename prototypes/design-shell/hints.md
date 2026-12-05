# Draft: design hints for page-shell.html (from round 2 of the shell prototype)

These would replace the comment at the top of `skills/engineering/designer/references/page-shell.html`.

- **First screen, in order.** Title states the finding. One sentence says what you need from Luiz. Then one card per open seam: the question, the pick in bold, why in one line, the risk, and a link to its other options. Then the whole model in one diagram, with a Today / Design toggle when today differs.
- **Outline on the right.** Sticky, every section, open seams marked with a dot, the current section bold. It hides under 1100px. It replaces the top nav strip.
- **Everything else folds.** Each part under the first screen is a `<details>` whose summary line states its result ("Proof: Neo4j holds nothing current that Postgres lacks"). An open seam's details hold its option table with the pick row tinted.
- **Grids divide their items.** Four seams get 4, 2 or 1 columns, never 3 + 1.
- **Motion.** Only the fold's chevron turns (160ms, cubic-bezier(.23,1,.32,1)), and it turns off under prefers-reduced-motion. The outline's current item, key presses and scroll never animate. Pressable things scale to .97 on :active. Hover styles sit under `(hover: hover) and (pointer: fine)`.
- **Tokens.** Colours come from `light-dark()` on `:root`. One accent for the record or the pick, one warm colour for what is open. The page works at 390px with no sideways scroll.
- **Leave out.** Luiz's approval (it lives in the session), and a status list drawn as a diagram.
- **Shape, not prose.** The first screen is drawn from fields the agent fills (title, ask, and per open seam: question, pick, why, risk, options). A check refuses the page before publish when a field passes its cap: title 12 words, ask one sentence of 25, question 8, pick 10, why one sentence of 20, risk 14. Folded sections and the diagram stay free HTML.
