# Hillclimb

**One change, one measurement, keep or revert.** For iterative work on one metric; a one-off fix is Bug fix or Perf issue.

1. Pick a case that reproduces the complaint, one metric, its direction, and a stop rule with a target and a minimum number of attempts.
2. Build the harness, show it separates easy from hard cases, vet it (**benchmark-checklist**), then freeze it. Record the baseline and a green regression gate.
3. Keep a `decision.tsv` outside the tree (**show-me-your-work**): id, hypothesis, change, before, after, delta, tests, verdict.
4. Loop: one hypothesis naming a mechanism; measure before and after; keep only past noise with the gate green, else revert in full; log the row. Independent hypotheses can run in parallel, each in its own workspace.
5. On a plateau, change category or combine near-misses before stopping. Never relax the stop rule. Then Land the kept changes in order.

**Reply:** metric, baseline to final, kept vs reverted, the `decision.tsv` path, the next idea.
