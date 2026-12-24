# Build

Only on Luiz's yes to building, given with or after the architecture ([FROM-DESIGN.md](FROM-DESIGN.md)), and never while a captain holds building.

1. **`work/<slug>/pieces.md`**: one row per piece with its slug (`<slug>-<piece>`), repo, landing bookmark, handoff file and the pieces it waits on.
2. **One handoff per piece** at `work/<slug>/pieces/<piece>.md`, with the sections of fork-tab's step 4: `class` is `Implementer: spec-to-code` unless the piece is a mechanical sweep; `links` names the design page, the architecture page, `notes.md` and `pieces.md`; `waits` holds only what is no landing (a deploy, another agent's check). Write into each:
   - The piece is built as its page says. A finding that changes the design or the architecture (a seam, an owner, a store, a file another piece owns, the order) stops that part and goes to Luiz from the piece, as a decision on thread `<slug>` naming the piece and the page it changes.
   - The piece asks Luiz itself, under its own name, for whatever only he holds (a landing or deploy approval, a switch, scope), never through another agent. Two pieces agree a shared shape by asking each other.
   - For what an agent, a model or a rule does, the lab step ([LAB.md](LAB.md)): which part it is, where its record is, and which steps are this piece's, in the path's order: primitives alone, joined, the version for production, compared.
3. **Start them all**, in order. A piece that waits on nothing starts with fork-tab from step 2. One that waits on others is booked now, and fleet makes its workspace and starts it once they have landed: `fleet agent start <slug>-<piece> --after <piece's slug>,... --workspace <repo>/<slug>-<piece> --base <bookmark>`, with fork-tab step 5's other flags, `--files` the ones its handoff names.
4. Reply with the lanes and the handoffs, then `fleet agent deliver --outside "design <slug> handed: <n> pieces"` and `fleet suspend me`. The deliver ends your lane; a bare suspend leaves it open.

The handoffs and `pieces.md` are the plan: no coordinator for a design (Luiz retired it on 2026-12-03, since its inbox items hid the piece and its scope), no plan file, no approval record.
