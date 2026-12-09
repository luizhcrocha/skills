# Perf issue

**Every fix is tied to a measurement.** Vet each number with **benchmark-checklist**.

1. Capture a baseline trace on the matching surface.
2. Trace the code and form hypotheses, cheapest mantra first: don't do it, don't do it again, do it less, later, when they're not looking, concurrently, cheaper. Stop at the first that meets the target.
3. Fix, one attempt at a time, each measured before the next. Across a function boundary → `architect`.
4. Compare the artifacts (post-fix trace against baseline). Then Land, with the numbers in the description.

Sustained work against a metric → Hillclimb.

**Reply:** baseline, after, delta, artifact path.
