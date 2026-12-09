# Feature

**You own the design. Plan, review, verify.**

1. Trace the affected subsystem. `architect` for the shape; name the data shape and its organizing structure before any logic.
2. Plan the order: gates before fan-out, disjoint work in parallel, shared writes split or serialized. Implementations with several valid shapes → **arena**.
3. Build, yourself or through delegates (tuca-mode's Delegation).
4. Verify on the matching surface. Inconclusive or the wrong surface is no pass: say so.
5. Small ordered changes, each verified before the next. A contested design → `interrogate` before landing. Then Land.

**Reply:** what you built, what you chose and why, open decisions.
