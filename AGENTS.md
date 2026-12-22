Skills live in two folders under `skills/`: `engineering/` (code work) and `productivity/` (everything else). tstack holds only what a model can't know about the fleet and how Luiz works with it; general guidance on code or behaviour stays out (Luiz, 2026-12-22).

Every skill has an entry in `.claude-plugin/plugin.json`, and a line in the top-level `README.md` and in its folder's `README.md`, the name linked to its `SKILL.md`. `scripts/tests/test_shipped_skills.py` checks all three.

## The fleet

The fleet (CLI, broker, fleet hook) lives in the fleet repo and its own plugin, `fleet plugin install`. tstack's fleet steps run when `fleet` is on PATH; tstack's hook has no fleet guard.

## Testing

- `just test-changed [REVSET]` runs only the suites whose inputs changed in REVSET (default `master@origin..@`, the stack) and prints which it chose and why. The table is `SCOPE` in `scripts/gates`; a path it doesn't name runs everything. A worker runs this before it reports.
- `just test` runs every suite in parallel, each one's output grouped under its PASS/FAIL line and duration. The lead runs it once per landing, on the stack's head, not after each worker.
- One suite alone: `just test-scripts`, `just test-lint-ts`, and the rest in `just --list`.
