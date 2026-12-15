---
name: setup-verification
description: "Audit a repo's verification against the seven-layer ladder (shape, static analysis, tests, formal methods, runtime, feedback loop, judgment), then add what is missing through devenv and the landing proof. Use for /setup-verification, \"what checks does this repo enforce?\", \"set this repo up\", or before trusting agents with a repo."
disable-model-invocation: true
---

# Set up verification

Nothing pushes checks into Luiz's repos any more (aimgr is gone). The one thing enforced from above is `fleet land`: a change lands only when the repo's landing proof passes. So a check protects the repo only when it **exists**, is **switched on where the code is**, and **runs in the landing proof**. Audit all three; most gaps are in the second and third.

Two modes. **Audit** (default) reads the repo and writes nothing in it. **Setup** closes gaps Luiz picked from an audit, as jj changes in the repo's own workspace.

## Audit

### 1. Find the landing proof

Read `.fleet/line.json`: `proof` and `targetedProof` name what `fleet land` runs. Follow it to the commands it really executes (a script, `pnpm check`, a gate's tier list). Write down which tiers or suites it runs and which exist but sit outside it. CI workflows and `just` recipes are not enforcement unless the proof runs them.

### 2. Inventory

Languages (by tracked files), packages or modules, `devenv.nix` (tools it provides), lint configs and where each applies (`files`/`overrides` globs, per-package configs), vendored lint packs (`tools/lint/tstack/manifest.toml`: its `revision` and `updated` against this repo's `master`).

### 2b. Declare entry points before counting

A dead-code count is noise until the tool knows every way the repo starts code. List them first: package `bin`/`main`, framework configs, scripts run by hand (`node tasks/x.ts`), Workers and containers named as **strings** in config files (`entrypoint: "src/worker.ts"`, a vite alias target, a test's `globalSetup`), and binaries the dev environment provides. Grep configs for quoted `src/...` paths. On troti-alpha this took knip's "unused files" from 338 to 4 real ones ([references/troti-alpha-knip.md](references/troti-alpha-knip.md)).

### 3. Score every layer, per package

For each row below record **exists / on where / in the landing proof**, with counts, per package when the repo has several. A rule on in one package of thirty is a gap in twenty-nine.

| Layer | Look for |
|---|---|
| 1 Shape | strict compiler settings (lang-* skill baseline); branded or refined types; escape hatches (`as unknown as`, `any`, `@ts-ignore`, `unsafe`, `# type: ignore`) per package; codemod tooling (ast-grep, ts-morph, gopls rename) |
| 2 Static | type check; formatter; linter and its rule set; the tstack pack's rules enabled (`lint/registry.toml` ids); **dead code and unused exports** (table below); import or architecture boundaries and a canary test that fails when a ban stops firing; unused dependencies |
| 3 Tests | count of test files against source; integration and end-to-end (real DB, workerd, browser); golden or snapshot; property-based; model-based; fuzzing; differential and contract; mutation; mocking of own modules (`vi.mock`, `vi.spyOn`, monkeypatch) |
| 4 Formal | TLA+/Quint/Alloy/Lean specs, and whether any gate model-checks them; specs only in `docs/` are records, not checks |
| 5 Runtime | assertion or invariant helpers and their call sites; tracing and logs; feature flags; gradual or canary deploys; record and replay |
| 6 Feedback | proof time, caching (Bazel, Nix), hermetic tool source (devenv), `test-changed`, evals |
| 7 Judgment | AGENTS.md, REVIEW.md, project skills; which lang-* rules live only as prose |

The tool to reach for, per layer and language, with sources: [references/tools.md](references/tools.md). Dead code per language, the checks the ladder most often lacks:

| Language | Check | Note |
|---|---|---|
| TypeScript | `knip` (unused files, exports, dependencies) | oxlint `no-unused-vars` sees one file only; knip has no baseline file, so ratchet with `rules` and `--max-issues` |
| Go | `deadcode -test ./...` (golang.org/x/tools), `unparam` | golangci's `unused` skips exported names, so `internal/` dead code goes unseen |
| Python | ruff `F401`/`F841`, `vulture` | vulture's whitelist file is the baseline |
| Rust | `dead_code` (on by default), `cargo-machete` | |
| Nix | `deadnix`, `statix` | |

### 4. Rules that drift

For each non-negotiable in the repo's lang-* skills, count violations per package and say which of these holds:

- a lint rule exists (registry id) and is on there: the count should be near zero; a high count means disables, check them;
- a lint rule exists but is off there, or still `trial`/`warn`: **switch-on gap**;
- no lint rule exists: **prose-only**, hand to `no-prose` or `correct`.

troti-alpha (2026-12-08) is the pattern: `as unknown as` in 141 files and `vi.spyOn` in 300+, both banned in lang-ts, both with rules in the pack, anti-slop on only for 1 package of 31 and tstack's own rules on for none.

### 5. Report

Write `~/.local/state/tstack/work/setup-verification/<repo>-<YYYY-MM-DD>.md`: the landing proof (step 1), the per-layer table (exists / on where / in proof), drift (step 4), and the gaps ranked by what they let through. Each gap names its fix and its owner skill (below). Give Luiz the gaps as one `fleet msg decide`, one gap per option, the report attached. Rerun later and diff against the last report to show drift.

## Setup

Only the gaps Luiz picked, in the repo's own jj workspace, one change per gap.

- **Tools come from `devenv.nix`**, on their latest release (`lang-nix`) unless the repo's own release-age gate refuses it (pnpm `minimumReleaseAgeStrict`: take the newest release it allows), or from the repo's package manager when that is how its other tools come. Never a global install.
- **Wire into the landing proof**, not git hooks: jj never runs git's hooks, so a devenv `git-hooks` entry does nothing here. A check outside the proof is advice.
- **Split dead from merely wide.** An export used only in its own file is a wider API, not dead code; knip's `ignoreExportsUsedInFile: true` leaves only names unused anywhere (troti-alpha: 1,620 exports became 68). Gate the dead; treat the wide as a separate, lower-stakes count.
- **Clean, then gate at zero, in two landings.** On a repo whose master moves fast, land the cleanup alone, then the gate step; rebase and rerun the check right before each landing, since others land new findings in between.
- **Baseline, then ratchet.** A new check on an old repo fails on what is already there. Record today's findings as an allowlist (knip `ignore`, a `deadcode` baseline file, ruff per-file ignores) so the proof goes green and blocks only new ones; say in the change how many the baseline holds.
- **Switch on before you write.** For a switch-on gap, widen the existing rule's `files` to the packages that lack it before adding anything new. Many packages at once: one list of those still to clean, emptied package by package ([references/troti-alpha-anti-slop.md](references/troti-alpha-anti-slop.md)).
- **Lint pack:** `lint-vendor update` to refresh a stale copy, then enable the rules the registry marks `error`.
- **Hand off what has its own skill:** a prose-only rule to `no-prose` or `correct`; driving the app to `create-verification-skill`; formal proofs to `create-formal-verification-skill`.
- **AGENTS.md** gets a short section: the checks the proof runs, how to run one alone, and which test kinds the repo uses.

Each change lands through `fleet land` like any other.

Running checks on the pool: a `fleet run` log keeps only its last line, so print one summary line (or `| gzip | base64 -w0` and decode locally); never pipe `fleet land` through `tail`, which hides its waiting lines until it ends.
