# Tools per layer and language (researched 2026-12-08)

The picks `setup-verification` reaches for. Each comes from three researcher passes over primary sources (docs, repos, release pages), kept below with their citations; versions are as of 2026-12-08 and move, so check the latest release before installing (lang-nix). "[I]" marks an inference the source did not state.

## Picks

| Layer / need | TypeScript (Vite+, pnpm, Workers) | Go | Python (uv) | Nix |
|---|---|---|---|---|
| 1 Illegal states | Effect Schema brands; strict tsconfig | `exhaustive` + `gochecksumtype` | basedpyright strict | - |
| 1 Codemods | ast-grep (syntax), ts-morph (type-aware) | `go fix` modernizers, gopls rename, ast-grep | LibCST, ast-grep | - |
| 2 Types / lint / format | `vp check` (Oxlint type-aware, Oxfmt) + tstack pack | golangci-lint v2, gofmt | ruff, basedpyright (`--writebaseline`) | nixfmt, statix |
| 2 Dead code | **knip** (no baseline file: ratchet with `rules`/`--max-issues`; watch fallow, which has `--baseline`) | **`deadcode -test`** diffed against a committed list, + `unparam` (golangci `unused` treats exported names as used) | ruff F401/F841/ARG + **vulture** with a whitelist | deadnix `-L` |
| 2 Boundaries | dependency-cruiser (`--ignore-known` baseline) + Oxlint `import/no-cycle`, `no-restricted-imports` | depguard + go-arch-lint | import-linter, ruff TID | - |
| 3 Property / model | fast-check (`fc.commands`, scheduler) | pgregory.net/rapid | Hypothesis (stateful) | - |
| 3 Golden | Vitest `toMatchFileSnapshot` | golden files | inline-snapshot or syrupy | - |
| 3 Fuzz | fast-check at high `numRuns`; Jazzer.js only if needed (slow-moving) | native `go test -fuzz` | Atheris | - |
| 3 Mutation | StrykerJS + vitest-runner, `--incremental` (spike under Vite+ first) | gremlins | mutmut 3 | - |
| 4 Formal | Quint to write specs, Apalache or TLC to check; ITF traces driven by a small hand-written test driver [I] | same; `testing/synctest` for concurrency | deal or icontract where contracts pay | - |
| 5 Runtime | Workers Logs, OTel export (OTLP/HTTP JSON), Tail Workers; Flagship (OpenFeature); gradual deployments (limited with Durable Objects); no DST framework for Workers: fast-check scheduler + Cloudflare's Vitest plugin | `testing/synctest` (GA since 1.25) | - | - |
| 6 Feedback | `@cloudflare/vitest-plugin`, Vitest `--changed`; evals: promptfoo, inspect_ai or Braintrust | go test cache | uv | flake `checks` as the hermetic gate; `devenv test` is not a sandbox [I] |

**Is knip the best?** Yes, for TypeScript. ts-prune, ts-unused-exports, unimported and tsr are archived or stale. Oxlint has no cross-file unused-export rule (oxc#22536 open). knip ships plugins for vite, vitest, vite-plus, wrangler, oxlint and pnpm. Its one gap is a baseline file; fallow (Rust, since 2026-03) has one and is worth a side trial, not yet a switch.

**Skip:** GritQL (CLI only ever an npm alpha), Alloy (no release since 2025-01), gopatch (no release since 2024), Antithesis for now ($2,999/month, no TypeScript SDK named), Bazel where Nix plus Vitest `--changed` suffice.

**Not verified** (marked in the sections below): Effect v4's brand API, Vitest browser mode's stability, Pact alternatives, Rocq, TLC and Apalache exit codes, the ITF spec, several release dates (GitHub rate limit).

---

## TS monorepo tooling research (read 2026-12-08)

Sources: `npm view <pkg> version time.modified` and `gh api repos/<owner>/<repo>[/releases/latest]` run 2026-12-08; docs URLs named per claim. "(inferred)" marks my own reasoning. Not tested against your repo.
Caveat: I did not run any tool on your repo. Accuracy and speed claims are from the vendors' own docs unless marked.

### 1. Dead code / unused exports

| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| knip 6.54.0 | 2026-12-08 (npm, GH release) | Whole-project: files, exports, types, deps, enum/class members. 30 contributors (GH API). Has plugins `vite`, `vitest`, `wrangler`, `vite-plus`, `oxlint`, `oxfmt`, `pnpm`, `stryker`, `playwright`, `nx` (GH `packages/knip/src/plugins`). pnpm workspaces supported (docs `features/monorepos-and-workspaces`). | No Solid-specific or Effect plugin (only `solidjs-vite-plugin`). No baseline file. Ratchet = per-type `rules` error/warn, `--max-issues N` budget, `--workspace`, `--production`, `--no-exit-code` (https://raw.githubusercontent.com/webpro-nl/knip/main/packages/docs/src/content/docs/guides/adopt-gradually.md). Needs a TS program, so it is slower than Rust tools (inferred). Has vite-plus bugs closed recently (issues #2397, #2406, #2292), so the integration is young. |
| fallow 3.55.0 | 2026-12-08 | Rust (uses oxc crates 0.158, GH Cargo.toml). Dead code, dupes, cycles, boundaries, complexity. 150+ framework plugins incl. Vite, Vitest, Cloudflare, Wrangler, Solid, Oxlint, Stryker, Playwright (https://fallow.tools/docs/frameworks/built-in/). Real baseline: `--save-baseline` / `--baseline`, plus `fallow audit` fails only on findings the branch adds, no file needed (README). Claims 20,558 files in 2.95s (own benchmark, fallow 2.100.0). | Repo created 2026-03-17 (GH API), 9 months old. Single-vendor claims. Knip and fallow differ in glob engines, so migrated configs can match different files (https://fallow.tools/docs/migration/from-knip/). Check Effect-heavy code for false positives (inferred). |
| ts-prune 0.10.3 | 2021-12 (GH release; npm modified 2022-05) | none | Abandoned. Its README points to knip (inferred; not re-read). |
| ts-unused-exports 11.0.1 | 2024-11-25 (npm) | Exports only | No GH releases, no framework plugins, no deps/files check. |
| unimported 1.31.1 | 2023-11-18 | none | GH repo `archived=true`. |
| tsr 1.3.4 | 2025-01-08 | none | GH repo `archived=true` (pushed 2025-10-23). |
| Oxlint 1.97.0 `no-unused-vars` | 2026-12-07 | Per-file only | Cross-file unused-export rule is an open request: https://github.com/oxc-project/oxc/issues/22536 (opened 2026-05-18, open on 2026-12-08). |
| tsc `noUnusedLocals` | n/a | Locals and imports only | "Report errors on unused local variables" (https://www.typescriptlang.org/tsconfig/noUnusedLocals.html). Never flags exports. Keep it on as a cheap complement. |

**Pick: knip.** It has the most maintenance (releases the same day I read, 12.8k stars), plugins for every tool in your stack (vite, vitest, wrangler, vite-plus, oxlint, oxfmt, pnpm), and a documented gradual-adoption path. Every older alternative is archived or stale. Gap: no baseline file, so ratchet with `rules` per issue type plus `--max-issues`. If a real baseline file matters more than maturity, trial fallow in parallel (`fallow audit` for PR-only gating) and compare output on your repo. I would not switch without that trial.

### 2. Architecture / import boundaries

| Tool | Last release | Needs ESLint? | Gotchas |
|---|---|---|---|
| dependency-cruiser 18.9.1 | 2026-12-08 | No, standalone CLI | Rules in `.dependency-cruiser.cjs`. Baseline built in: `--baseline`, `--ignore-known`, `depcruise-baseline` (https://raw.githubusercontent.com/sverweij/dependency-cruiser/main/doc/cli.md). Has a knip plugin. Cycles, orphans, layer rules, pnpm workspace aware (inferred; verify `tsconfig`/`enhancedResolveOptions` for workspace paths). Slow on 4.6k files without caching (inferred; has `--cache`). |
| Oxlint `import/no-cycle`, `import/no-relative-parent-imports`, `no-restricted-imports` | 1.97.0 | No | Native in `crates/oxc_linter/src/rules/{eslint,import}` (GH). `no-restricted-imports` is path/pattern based, one config for the whole repo. Per-folder zones are not supported: open issue https://github.com/oxc-project/oxc/issues/20881. `import/no-restricted-paths` (zones) is only a suggestion: https://github.com/oxc-project/oxc/issues/13789. Bug open: #27258 (negated patterns). Use `overrides` per glob to approximate zones (inferred). |
| eslint-plugin-boundaries 7.4.5 | 2026-11-25 | Yes (ESLint plugin) | Oxlint JS plugins are "alpha", ESLint v9 API compatible, unsupported: custom parsers, type-aware rules (https://oxc.rs/docs/guide/usage/linter/js-plugins). Plugin not on their conformance list; whether it works is untested (inferred). It resolves imports via ESLint import resolvers, which Oxlint may not provide (see oxc#28185). |
| Nx module boundaries (`@nx/eslint-plugin` 24.1.1) | 2026-12-08 | Yes, and needs Nx project graph | Not a fit for a pnpm-only repo. |
| madge 8.0.0 | 2024-08-05 | No | Cycles and graph only, no rules, stale. |
| fallow `architecture`/`guard` | 2026-12-08 | No | Presets (layered, hexagonal, feature-sliced), baseline. Young (see section 1). |

**Pick: dependency-cruiser for layer/package rules and baseline (known violations), plus Oxlint native `import/no-cycle` and `no-restricted-imports` for fast editor feedback.** Neither needs ESLint. eslint-plugin-boundaries is the risky one under Oxlint; skip it unless a spike proves it works. Revisit when oxc#13789 lands.

### 3. Codemods

| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| ast-grep 0.51.3 | 2026-11-16 | Tree-sitter patterns in YAML, `ast-grep scan` / `-U` apply fixes, `ast-grep test` for rules (https://ast-grep.github.io/guide/rewrite-code.html). 17k stars. | Syntactic only, no type info. Pre-1.0 semver. Good for banning patterns in CI as well. |
| jscodeshift 17.4.1 | 2026-12-07 | Mature JS-API codemods with recast, preserves formatting. | Slow-ish, no type info, TS handling via parser option. |
| ts-morph 28.0.0 | 2026-04-12 | Full type-checker access, so semantic codemods (rename symbol, find references). | Slow on large programs, tied to TS version, 8 months between releases (still pushed 2026-11-22). |
| oxc-parser 0.162.0 / oxc-transform | 2026-12-07 | Fast ESTree-compatible parser for hand-written scripts, and the Oxlint JS plugin API for lint-style fixes. | A parser, not a codemod framework (no recast-style printing). Pre-1.0. Use it when you need speed (inferred). |
| GritQL (`@getgrit/cli`) | npm: `0.1.0-alpha.1743007075` (2025-03-26); GH release v0.0.3 2026-03-30 | Declarative query language, repo active (pushed 2026-12-07). | The CLI was published only as an alpha, and its dedicated hosted service may have changed (not checked). Smallest ecosystem here. |

**Pick: ast-grep for syntactic refactors and as a custom-rule lint (fast, rule files with tests). ts-morph for the few type-aware migrations.** Skip GritQL.

### 4. Branded types / illegal states

| Tool | Version | Notes |
|---|---|---|
| Effect `Schema.brand` / `Brand` | `effect` 4.2.1 (2026-12-06) | Runtime-validated brands, same schema yields type and decoder. Decode at the boundary, pass the brand inward. I did not re-read the v4 brand docs; confirm the exact v4 API before writing guidance. |
| `@effect/language-service` 0.87.5 | 2026-10-16 | TS language-service plugin with Effect diagnostics (README). It runs in the editor or `tsc` patched build, not in Oxlint. I found no diagnostic that forces brand use. |
| `@effect/eslint-plugin` 0.3.2 | 2026-09-18 | ESLint-only, few rules (inferred from README; not checked rule by rule). |
| Oxlint type-aware (`typescript/*`) | 1.97.0 | `typescript/no-unsafe-*` style rules push against `any`, but no rule says "this `string` should be a branded type". |

Verdict: no off-the-shelf lint enforces brand usage that I found. **Pick: Effect Schema brand + enforce with an ast-grep rule (e.g. ban `: string` for fields named `*Id` / `as UserId` casts outside the brand module) + knip to catch unused constructors.** The ast-grep rule is my suggestion (inferred), not an existing package.

### 5. Testing

| Need | Tool | Version / last release | Status and gotchas |
|---|---|---|---|
| Property-based | fast-check | 4.11.0, 2026-11-27 (GH v4.11.0 on 2026-11-21) | Active. Pairs with Vitest via `@fast-check/vitest` (not checked). |
| Model-based | fast-check `fc.commands`, `fc.modelRun`, `fc.asyncModelRun` | same | Present in docs (https://fast-check.dev/docs/advanced/model-based-testing/). Same package, no extra dep. |
| Fuzzing | Jazzer.js `@jazzer.js/core` | 4.0.0, 2026-04-15 (GH repo pushed 2026-12-07, last non-dep commit I saw: 2026-11-02, "apply Prettier") | Still maintained but slow cadence (about 1 major in 8 months, 368 stars). Coverage-guided, native addon, Node only. Not usable inside Workers; fuzz pure parsers/decoders in Node. Fast-check is the lower-cost option for most of your code. |
| Mutation | StrykerJS `core` + `vitest-runner` | 10.1.1, 2026-10-23 | Vitest runner peer `vitest >=2.0.0` (npm). Open issue "10.1.1 + Vitest 5: `--logLevel debug` crashes" (#6272) shows people running it on Vitest 5; other open runner bugs: #6352, #6370 (false Survived with file-scoped fixtures). Incremental: `--incremental`, state file `reports/stryker-incremental.json` (https://stryker-mutator.io/docs/stryker-js/incremental/). `vitest.related: true` default runs only related tests. Vite+ compatibility: no issue found mentioning vite-plus; whether `vp test` is a drop-in for stryker's `vitest` import is unknown (inferred risk, spike it). Do not run on 4.6k files; scope with `mutate` globs per package and use incremental in CI. |
| Snapshot/golden | Vitest `toMatchFileSnapshot` | in Vitest 5.1.2 (2026-11-25) | Documented (https://vitest.dev/guide/snapshot). Use for generated outputs and wire formats. |
| Contract | Pact JS `@pact-foundation/pact` | 17.1.4, 2026-09-07 (repo pushed 2026-12-07) | Consumer-driven, needs a broker. Worth it only with several independently deployed consumers/providers. For Worker-to-Worker inside one monorepo, share an Effect Schema/Zod contract and test both sides against it (inferred). I did not evaluate other alternatives (e.g. Specmatic, Schemathesis) from primary sources. |
| E2E | Playwright 1.65.2 (2026-12-08); Vitest browser mode (Vitest 5 docs `guide/browser`) | | Playwright for full flows and Workers via `wrangler dev` / `unstable_dev` (not checked). Vitest browser mode for Solid component tests; knip has `playwright` and `playwright-ct` plugins. Browser-mode stability label not confirmed (my grep for "experimental/stable" failed). |

**Picks:** fast-check (property + model) now; Playwright for e2e and Vitest browser for components; `toMatchFileSnapshot` for goldens; Stryker only on critical pure packages with `--incremental`, after a Vite+ spike; Jazzer.js only for parsers handling untrusted input; Pact only if you have truly separate consumers.

### Summary of open items for a spike
1. knip: run with `vite-plus`, `vitest`, `wrangler` plugins on the full repo, count false positives, set `rules` to warn.
2. Compare fallow on the same repo (baseline + `audit`).
3. Try depcruise with workspace paths and `--baseline` on the repo.
4. Check Stryker vitest-runner under `vp`.

---

## Verification tooling picks, Go / Python (uv) / Nix, as of 2026-12-08

All sources read 2026-12-08. "Last release" = latest tag/release/proxy/PyPI date I could read.
(inf) = my inference, not stated by the source. (unv) = from prior knowledge, not re-fetched today.
GitHub REST API was rate-limited mid-run, so some dates come from `git ls-remote`/bare clone (last commit) or PyPI/proxy.golang.org.

======================================================================
## A. GO (golangci-lint v2 std + exhaustive, -race, rapid, fuzz, synctest)
======================================================================
Context: golangci-lint latest v2.15.0, 2026-10-16 (https://github.com/golangci/golangci-lint/releases). Go 1.25 graduated testing/synctest from experiment (https://go.dev/blog/testing-time).

### A1. Dead code / unused exports / unused params
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| `unused` (golangci; = staticcheck U1000) | staticcheck honnef.co/go/tools v0.8.2, 2026-10-12 (https://proxy.golang.org/honnef.co/go/tools/@latest) | Already in `standard`. | Per-package analysis treats exported types/funcs/vars/consts and exported methods as used (rules 1.1-1.4, 2.1: https://raw.githubusercontent.com/dominikh/go-tools/master/unused/unused.go). So it does NOT report unused exports. Opts: exported-fields-are-used, parameters-are-used, local-variables-are-used, generated-is-used (https://raw.githubusercontent.com/golangci/golangci-lint/HEAD/.golangci.reference.yml). |
| `deadcode` (x/tools/cmd/deadcode) | x/tools v0.53.0, 2026-11-17 (https://proxy.golang.org/golang.org/x/tools/@latest) | Whole-program RTA from `main` packages: finds unreachable funcs incl. exported ones. `-test` includes test mains; public API dead under `-test` = coverage gap. `-json`/`-f` template output. | Only `main` packages are roots; a library-only module has no roots (inf). Single GOOS/GOARCH/tags per run; linkname blind spot; skips generated and marker methods by default (https://raw.githubusercontent.com/golang/tools/HEAD/cmd/deadcode/doc.go). No baseline flag. |
| `unparam` | pseudo-version 2026-11-02 (https://proxy.golang.org/mvdan.cc/unparam/@latest) | Unused/constant params and results. golangci wraps it. | `check-exported` default false; enabling it yields editor false positives and only helps if nothing external imports the code (reference.yml above). |
| `revive` unused-parameter | (not checked) | Cheaper param check. | Noisy on interface impls (unv). |

Baseline: golangci has `issues.new`, `new-from-rev`, `new-from-merge-base`, `new-from-patch` (reference.yml L4893-4905). That is "only report on changed lines", not a findings file. For deadcode, baseline by committing the sorted `-f='{{range .Funcs}}{{println .Position}}{{end}}'` line output and diffing in CI (inf; the doc recommends line-oriented output for intersecting runs).
PICK: keep `unused` (free, exported-blind) + enable `unparam` with default non-exported scope; add `deadcode -test ./...` as a separate CI gate over the module's `main` packages, diffed against a committed list (new dead exported funcs fail). Reason: only deadcode sees unused exports, and a diff file is the only baseline it supports.

### A2. Import / architecture boundaries
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| depguard (golangci linter) | v2.3.0 tag, last commit 2026-11-02 (git ls-remote OpenPeeDeeP/depguard) | allow/deny lists per file glob ($test, $gostd, $all) and per package. Already inside golangci. | Package-path allow/deny only, no layer or component model (inf). |
| go-arch-lint (fe3dback) | v1.19.3, 2026-11-27 (https://proxy.golang.org/github.com/fe3dback/go-arch-lint/@latest) | YAML components with `mayDependOn`, vendors, deepScan; standalone CLI that models layers. Fits a 158-package module. | Separate binary and config; not in golangci. (README: https://raw.githubusercontent.com/fe3dback/go-arch-lint/master/README.md) |
| gomodguard | v2.1.1, 2026-05-02 (https://api.github.com/repos/ryancurrah/gomodguard/releases/latest) | Allow/block whole modules in go.mod. | Module level only; not for intra-repo layering. |
| `go list` test | n/a | `go list -deps -f` in a Go test; zero deps. | You write and maintain the rules (inf). |
PICK: depguard (already in golangci) for third-party and stdlib bans; add go-arch-lint if you need true layering across 158 packages; otherwise a `go list`-based test. Why: layering is the part depguard cannot express.

### A3. Type / illegal-state checks
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| exhaustive | v0.18.0, 2026-11-29 (https://proxy.golang.org/github.com/nishanths/exhaustive/@latest) | Enum switch/map-literal/type-switch (`check: [switch, mapliteral, typeswitch]` in golangci). `explicit-exhaustive` limits to `//exhaustive:enforce`. | `default-signifies-exhaustive` defeats it if true (reference.yml L512+). |
| gochecksumtype (go-check-sumtype) | v0.5.0, 2026-08-28 (https://proxy.golang.org/github.com/alecthomas/go-check-sumtype/@latest) | Sealed-interface sum types via `//sumtype:decl`; in golangci. | 0.x; `default-signifies-exhaustive` default true, set false for strictness (reference.yml L765). |
PICK: both. exhaustive for const enums (already on), gochecksumtype for interface sum types, with `default-signifies-exhaustive: false`.

### A4. Codemods
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| `go fix` modernizers | Go 1.26 release notes (https://tip.golang.org/doc/go1.26) | Rewritten: dozens of modernizers on the go vet analysis framework, plus `//go:fix inline` for your own API migrations. | Historical fixers removed. |
| gopls rename / x/tools refactors | gopls v0.24.0, 2026-10-15 (https://github.com/golang/tools releases) | Type-aware rename, extract, inline. | Interactive/LSP driven (inf). |
| gofmt -r | stdlib | Tiny expression rewrites. | No type info; limited. |
| ast-grep | 0.51.3, 2026-11-16 (https://github.com/ast-grep/ast-grep/releases) | Cross-language structural search/rewrite incl. Go, YAML rules, CI scan. | Syntactic only. |
| gopatch (uber-go) | v0.4.0, 2024-04-03 (https://proxy.golang.org/github.com/uber-go/gopatch/@latest) | Semantic-patch syntax for Go. | No release in ~2.7 years: low-maintenance. |
PICK: `go fix` for modernization and `//go:fix inline` for API migrations; gopls for renames; ast-grep for bespoke structural rewrites. Skip gopatch.

### A5. Testing
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| gremlins (go-gremlins) | v0.8.0, 2026-12-06 (https://proxy.golang.org/github.com/go-gremlins/gremlins/@latest) | Active. `--test-selection` runs only tests reaching each mutant; `--diff` limits to changed code; FLAKY status via `--confirm-kills` (README https://raw.githubusercontent.com/go-gremlins/gremlins/main/README.md). | 0.x: flags/config may change between minors; only current minor maintained (same README). |
| avito-tech/go-mutesting | v2.3.1 release 2025-12-26; proxy pseudo-version 2026-10-02 (https://api.github.com/repos/avito-tech/go-mutesting/releases/latest) | Maintained fork; exec-command scripts. | Package-granular test run by default (README). |
| zimmski/go-mutesting | v1.2, 2021-06-10 | Original. | Abandoned. |
| ooze (gtramontina) | tag v0.3.1, last commit 2026-08-19 (git ls-remote) | Runs inside `go test` via a test file. | Small project; the Go proxy cache still showed v0.2.0 (2023), so verify the version you pin. |
| rapid | pgregory.net/rapid v1.3.0, 2026-03-30 (https://proxy.golang.org/pgregory.net/rapid/@latest) | Property tests, state machines, shrinking. | Stable. |
| Golden/snapshot | goldie v2.8.0 2025-10-11; go-snaps v0.5.26 2026-11-23; autogold v2.3.1 2026-02-10; go-cmp v0.7.0 2025-01-14 (proxy.golang.org) | goldie: file goldens, `-update`. go-snaps: inline-ish snapshot, active. autogold: golden via go-cmp diff, `-update`. | Pick one; `go-cmp` is the diff engine under several (inf). |
PICK mutation: gremlins (only actively released module-friendly one; use `--diff` in PR CI, full run nightly). Property: keep rapid (testing/quick is frozen: prefer rapid for new tests, inf). Goldens: go-snaps if you want in-tree snapshots, goldie for file goldens.

======================================================================
## B. PYTHON (uv, ruff, basedpyright)
======================================================================
Releases: ruff 0.17.6 2026-11-19 (https://api.github.com/repos/astral-sh/ruff/releases/latest); basedpyright v1.40.2 2026-10-04 (https://api.github.com/repos/detachhead/basedpyright/releases/latest).

### B1. Dead code / unused
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| ruff F401/F841/ARG001-005 | 0.17.6 | Unused imports, locals, args. Fast, fixable. | Local/file scope only; no cross-module unused symbol. ARG002 = unused method arg (https://docs.astral.sh/ruff/rules/unused-method-argument/). No baseline: use per-rule `per-file-ignores` or `--add-noqa` (unv). |
| basedpyright reportUnused{Import,Class,Function,Variable,Parameter,Expression,...} | v1.40.2 | Same class of finding in editor/CI; `reportUnusedParameter` exists (https://docs.basedpyright.com/latest/configuration/config-files/). | Not cross-module either. Real baseline: `basedpyright --writebaseline` (https://docs.basedpyright.com/latest/benefits-over-pyright/baseline/). |
| vulture | v2.16, 2026-03-25 (https://pypi.org/pypi/vulture/json) | Whole-project unused code with confidence %, `--min-confidence`, `--make-whitelist > whitelist.py` as baseline (README https://raw.githubusercontent.com/jendrikseipp/vulture/main/README.md). | Heuristic; framework false positives -> whitelist. |
| deadcode (albertas) | v2.7.0, 2026-11-17 (https://api.github.com/repos/albertas/deadcode/releases/latest) | vulture-like plus `--fix`/`--dry`; ignore-names, ignore-if-decorated-with, ignore-if-inherits-from in pyproject (README https://raw.githubusercontent.com/albertas/deadcode/main/README.md). | Single maintainer (inf); less battle-tested than vulture. |
PICK: ruff F401/F841/ARG (already house) + basedpyright baseline for types; vulture `--min-confidence 80` with a committed whitelist.py as the cross-module gate. Why: only vulture-class tools see unused module-level symbols; deadcode is the alternative if you want auto-fix.

### B2. Import / architecture boundaries
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| import-linter | 2.17, 2026-11-18 (https://pypi.org/pypi/import-linter/json) | Contracts in pyproject: layers, forbidden, independence, etc.; `ignore_imports` for known violations = baseline (docs https://import-linter.readthedocs.io, unv for exact contract list). | Static imports only. |
| ruff TID251 banned-api, TID253 | 0.17.6 | Ban specific imports/attrs or module-level imports (https://docs.astral.sh/ruff/rules/banned-api/). | Per-name bans, no layers. |
PICK: import-linter for layers/forbidden contracts; ruff TID251 for individual bans (e.g. `typing.Any`, `datetime.utcnow`).

### B3. Type checking (maturity Dec 2026)
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| basedpyright | v1.40.2 | Strict + baseline + extra rules; house pick. | Tracks pyright, ~1 release per upstream (inf). |
| ty (Astral) | 1.3.0, 2026-12-07; PyPI classifier "5 - Production/Stable" (https://pypi.org/pypi/ty/json) | Fast, LSP, rule levels, per-file overrides, designed for gradual adoption (https://github.com/astral-sh/ty). | Newest checker; strict-mode parity and plugin ecosystem unverified (inf). |
| pyrefly (Meta) | 1.5.3, 2026-12-08 (https://pypi.org/pypi/pyrefly/json) | Used at Google (replacing Pytype), Instagram; checks PyTorch/NumPy/JAX etc. (README https://github.com/pyrefly-org/pyrefly). | Different inference rules from pyright: expect diff on same code (inf). |
| mypy | 2.4.1, 2026-10-28 (https://pypi.org/pypi/mypy/json) | Mature, plugin API (pydantic, django). | Slowest; no reason to add if basedpyright is in place (inf). |
PICK: stay on basedpyright strict+baseline as the gate. Add ty as a non-blocking second opinion/editor LSP given uv/ruff alignment (inf). Pyrefly is credible but a third checker adds noise.

### B4. Codemods
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| LibCST | v1.9.0, 2026-07-29 (https://api.github.com/repos/Instagram/LibCST/releases/latest) | Format-preserving, scope/metadata-aware codemods; `libcst.tool codemod`. | Verbose API. |
| ast-grep | 0.51.3, 2026-11-16 | Quick structural rewrites, YAML rules. | Syntactic. |
| ruff fixes / `ruff check --fix` UP rules | 0.17.6 | Modernization built in. | Fixed rule set. |
| Bowler | not checked | Built on lib2to3, which is removed from stdlib in 3.13 (unv). | Treat as dead (inf). |
PICK: ruff UP/--fix for modernization, ast-grep for simple rewrites, LibCST for scope-aware one-off codemods.

### B5. Testing
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| Hypothesis | v6.170.35, 2026-12-08 (https://api.github.com/repos/HypothesisWorks/hypothesis/releases/latest) | Very active; `hypothesis.stateful` RuleBasedStateMachine for model-based tests (unv, docs https://hypothesis.readthedocs.io/en/latest/stateful.html). | Keep a DB/profile for CI. |
| mutmut | 3.8.0, 2026-09-12 (https://api.github.com/repos/boxed/mutmut/releases/latest) | Linux/macOS/Windows; `source_paths`, pytest only; stats run maps tests to mutated functions (README https://raw.githubusercontent.com/boxed/mutmut/main/README.rst). | Windows has no fork, so slower. v3 writes to `mutants/`. |
| cosmic-ray | release/v8.9.0, 2026-11-10 (https://api.github.com/repos/sixty-north/cosmic-ray/releases/latest) | Distributed, session DB, many operators. | Heavier config. |
| syrupy | 7.0.4, 2026-12-06 (https://pypi.org/pypi/syrupy/json) | pytest snapshot plugin, file-based. | |
| inline-snapshot | 0.37.1, 2026-12-06 (https://pypi.org/pypi/inline-snapshot/json) | Snapshots written into the test source; `--inline-snapshot=fix`. | 0.x. |
| Atheris | 3.1.0 on PyPI 2026-06-17; README: Linux/macOS only, Python 3.11-3.14 (https://raw.githubusercontent.com/google/atheris/main/README.md) | Maintained; libFuzzer-based coverage fuzzer. | No Windows; PyPI wheels bundle a libFuzzer that may not match your Clang when fuzzing C extensions. |
PICK: Hypothesis (+stateful), mutmut 3 (simpler, pytest-native; cosmic-ray if you need distribution), inline-snapshot for small values and syrupy for large/structured, Atheris only for parser/decoder fuzz targets (Hypothesis covers the rest).

======================================================================
## C. NIX FLAKES / DEVENV
======================================================================
### C1. Dead code / lint
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| deadnix | v1.3.2 tag, last commit 2026-10-03 (git ls-remote astro/deadnix); crates.io shows 1.3.1 2025-07-21 | Unused bindings; flags `-l` (skip lambda args), `-L` (skip pattern names, needed for callPackage), `-_`, `-e` auto-edit, exits non-zero on findings (README https://github.com/astro/deadnix). | Use `-L` for nixpkgs-style modules. |
| statix | v0.5.8 tag, last commit 2026-07-26 (git ls-remote oppiliappan/statix); crates.io listing stale (2022) so ignore it | Antipattern lint with `fix`; `statix check`. | Slow release cadence, but still receiving commits. |
PICK: deadnix (`-L`) + statix check in CI; both light.

### C2. Hermetic builds / checks
| Item | Source | Notes |
|---|---|---|
| `nix flake check` | https://nix.dev/manual/nix/latest/command-ref/new-cli/nix3-flake-check.html | Evaluates all flake outputs and builds `checks.<system>.*`; put lints/tests in `checks` so they are sandboxed and cached. Use `--all-systems` if you target several (unv). |
| devenv `devenv test` | https://devenv.sh/tests/ | Builds the env, runs `enterTest` (detects `.test.sh`); docs suggest tasks with `before = devenv:enterTest` for dependencies/parallelism. devenv last commit 2026-12-08, tag v2.4.0 (git ls-remote). NOT a sandbox: runs in the dev environment (inf). |
| NixOS VM tests | https://nixos.org/manual/nixos/stable/ ("NixOS Tests" chapter) | `nixosTest`/testers.runNixOSTest; needs KVM; use for service integration. |
PICK: flake `checks` as the hermetic gate (build + deadnix + statix + formatter check, wired to `nix flake check`); `devenv test` for dev-shell/process smoke; NixOS VM tests only for services/modules.

### C3. Formatter
| Tool | Last release | Fit | Gotchas |
|---|---|---|---|
| nixfmt | 1.5.0, 2026-09-10 (https://raw.githubusercontent.com/NixOS/nixfmt/master/CHANGELOG.md) | "Official formatter" by the Nix formatting team, standard format in standard.md (README https://github.com/NixOS/nixfmt). | One file per invocation; use treefmt/`nix fmt` for a project (README says so). |
| alejandra, nixpkgs-fmt | (not checked) | Older alternatives. | Not the official style. |
PICK: nixfmt via treefmt-nix/`formatter` flake output, with `nix fmt -- --check` in `checks`.

======================================================================
## Caveats
- Dates from `git ls-remote`/bare clone are last-commit dates, not release dates.
- Not re-fetched today (unv): hypothesis stateful docs, import-linter contract names, nix flake check flag details, Bowler status, nixpkgs-fmt/alejandra status.
- Rapid, gremlins etc. were checked on the Go proxy; GitHub API limits blocked release metadata for ~15 repos.

---

## Verification ladder, layers 4-6 (read 2026-12-08)

Stack: TS on Workers (DO, Workflows, D1/PG), Go, Python; Nix/devenv; custom CI gate; agents write code (headless, machine-readable).
Conventions: "[I]" = inferred, not stated by source. "Not found" = the fetched page did not say. Dates are release dates from the GitHub API unless noted. Several GitHub release pages were unreadable (403 rate limit), so some versions are missing.

## Layer 4: Formal methods

### 4a. Spec languages and checkers

| Tool | Status (source, read 2026-12-08) | Fit | Gotchas |
|---|---|---|---|
| TLA+ / TLC (tlaplus 1.8.0, 2026-12-06) https://api.github.com/repos/tlaplus/tlaplus/releases/latest | Actively released | Concurrency, protocols, DO/Workflow state machines (explicit-state, exhaustive on small bounds) | JVM. Headless: `java -jar tla2tools.jar Spec.tla`, auto-reads Spec.cfg, `-workers auto`, `-dumpTrace json file` gives a JSON counterexample, `-tool` wraps output in message codes, `-generateSpecTE` writes a trace-explorer spec (https://docs.tlapl.us/using:tlc:start). Exit codes not documented on that page. |
| Apalache (0.63.0, 2026-11-10) https://api.github.com/repos/apalache-mc/apalache/releases/latest | Active | Symbolic (SMT) checking of TLA+ with large or unbounded data and inductive invariants | `apalache-mc check --length --inv --out-dir`, full log in detailed.log, default heap 4096m via `JVM_ARGS` (https://apalache-mc.org/docs/apalache/running.html). ITF and exit codes not on that page. Bounded length only, unless you prove inductiveness. |
| Quint (v0.35.0, 2026-11-27) https://github.com/informalsystems/quint/blob/main/CHANGELOG.md | Maintained by the Quint core team, with a release every week or two (README: https://github.com/informalsystems/quint). Docs moved to quint.sh. | TLA-like semantics with TS-like syntax, the friendliest for agents. `quint run` (random simulation), `quint verify` (Apalache by default). | v0.35.0 adds `--backend veil` (Veil model checker, `--proofs` for Lean proofs); `--backend=tlc` since v0.31.0; ITF output via `--out-itf` (v0.30.0) and for verify (v0.21.2); `--mbt` traces carry action names and nondet picks. `--witnesses` deprecated in 0.34. Veil is new, so [I] treat it as experimental. |
| P (p-org/P) https://github.com/p-org/P | Active (3.8k stars; PeasyAI AI tooling v1.0.0 2026-03-05). Used inside AWS (S3, DynamoDB, etc.). | Message-passing state machines with systematic interleaving exploration and fault injection. Closest to DST in the formal tier. | Needs .NET and JDK. README gives no `p check` docs, no code-gen targets, no trace format. Its own language and tooling, with no TS or Go bridge [I]. |
| Alloy 6 (v6.2.0, 2025-01-09) https://api.github.com/repos/AlloyTools/org.alloytools.alloy/releases/latest | Last release almost 2 years old. 48 open issues. Maintenance is slow (https://github.com/AlloyTools/org.alloytools.alloy). | Relational and data-model design (schema, permissions) | Java 17+. Headless CLI and output formats not found. Skip. |
| Lean 4 (v4.36.0, 2026-11-16) https://api.github.com/repos/leanprover/lean4/releases/latest | Very active | Proofs about pure algorithms and kernels. A proof is its own CI check (`lake build`, exit code). | High effort, no TS/Go bridge. Only worth it for a small critical pure core. Quint's Lean proofs route via Veil (changelog above) is the one pragmatic link. |
| Rocq | Not researched (no primary source read). | n/a | n/a |
| Z3 (5.5.0, 2026-12-05) https://api.github.com/repos/Z3Prover/z3/releases/latest ; cvc5 (1.4.2, 2026-10-08) https://api.github.com/repos/cvc5/cvc5/releases/latest | Both active | Solver libraries for checkers and for the narrow "does this constraint set have a solution" problems (permissions, config validity). Z3 has TS/Python/Go bindings [I, not verified]. | An SMT library is a tool you drive, not a verifier of your code. |

### 4b. Design-by-contract and property libraries

| Tool | Status | Fit | Gotchas |
|---|---|---|---|
| deal (Python) https://github.com/life4/deal | 1,304 commits, "in production since 2018", release date not found | Contracts plus pytest/Hypothesis plus a formal-verification mode | Python only. Maintenance unclear from the page, so check PyPI before adopting. |
| icontract (Python) https://github.com/Parquery/icontract | 296 commits, release date not found | Contracts, with Hypothesis (icontract-hypothesis) and CrossHair integrations | Same caveat on recency. |
| Hypothesis (Python) https://github.com/HypothesisWorks/hypothesis | 18k commits, active | Property and stateful tests, fits the script layer | Stateful API not confirmed from that page. |
| fast-check (TS) https://github.com/dubzzz/fast-check | 5.x line, Node 22.12+, TS 5.8+, 7k commits | Property and model-based tests. Its async scheduler explores promise orderings, which suits DO and Workflow races. | API details (`fc.commands`, scheduler) not confirmed on the README, so read its docs. Not a DST: it only reorders promises. |
| Go | Go 1.26 testing page (https://go.dev/doc/go1.26) | Native `testing/fuzz`, plain `if` plus panic for contracts | No DbC library evaluated. |
| TS DbC | Not researched | Zod or typed branded types at boundaries [I] | |

Pick (4): TLA+ spec checked with Apalache or TLC for anything with a protocol/state-machine/concurrency core (DO ownership, Workflow step retries, idempotency); author in Quint if agents write the spec, because it has a maintained CLI and ITF traces. Use TLC for exhaustive small-bounds runs and Apalache for symbolic/inductive ones. Skip Alloy and Lean unless a specific need appears. Use Hypothesis and fast-check for contracts at the unit level. P only if you grow into a multi-node distributed protocol.

### 4c. Running headless in CI and tying specs to tests

- Both checkers are JVM jars, so they pin cleanly in a Nix flake. Run `quint verify --backend=apalache|tlc spec.qnt` or TLC directly. Machine-readable: TLC `-dumpTrace json`, Quint `--out-itf` (changelog above). Gate on process exit code [I: TLC and Apalache exit-code semantics not confirmed on the pages read, so test them locally before trusting].
- Make the CI gate cheap: run only the specs whose files changed, with small bounds, and nightly with larger bounds [I].
- Spec to tests: Quint Connect (https://github.com/informalsystems/quint-connect) replays Quint simulation traces against the implementation and diffs state per step, printing `QUINT_SEED` for repro. It is Rust only (Apache-2.0, no release info found). For TS and Go there is no maintained equivalent in what I read. Gap: write a ~100-line driver that reads ITF JSON (`quint run --out-itf` or `--mbt`) and calls your handlers [I]. ITF format spec was not read.
- Trace checking in the other direction (production trace against spec): P has PObserve runtime monitoring (README above); nothing found for TLA+/Quint.

## Layer 5: Runtime

### 5a. Deterministic simulation

| Tool | Status | Fit | Gotchas |
|---|---|---|---|
| Go `testing/synctest` | GA in Go 1.25 (https://go.dev/blog/testing-time) | Fake clock plus bubble for goroutines, with race-detector integration | Mutexes, network I/O and syscalls are not durably blocking, so use in-memory fakes. |
| gosim (Go) https://github.com/jellevandenhooff/gosim | "Experimental", 80 commits, API will change | Whole-system simulation (net, FS, restarts) with seed replay | Incomplete OS APIs (no UDP, no hostnames). Last activity not shown. Try only on one service. |
| Antithesis https://antithesis.com/docs/ , pricing https://antithesis.com/pricing/ | Commercial. Teams (Beta) $2,999/month list, 2,400 compute hours. Open-source tier lists Bombadil (UI PBT, MIT) and Hegel. | Hermetic simulation of Docker Compose or K8s containers, a good fit for Go services | SDKs: Go, Java, C, C++, JavaScript, Python, Rust, .NET. TS not named. No internet inside the sim. Workers runtime (workerd/Miniflare in a container) is a [I] possible path, untested. hegel-core is archived (2026-07-01) with Hegel moving to FFI libs (https://github.com/antithesishq/hegel-core). |
| TigerBeetle VOPR https://github.com/tigerbeetle/tigerbeetle/blob/main/docs/internals/vopr.md | Internal to TigerBeetle | Pattern reference only | Not packaged for reuse (page silent). |
| TS/Workers | No DST framework found in primary sources | fast-check scheduler for async interleavings, plus workerd tests via Cloudflare's Vitest integration (local Miniflare runtime, simulates DO alarms and Workflows; https://developers.cloudflare.com/workers/testing/vitest-integration/) | The docs do not claim determinism. |

Note: Cloudflare's current docs recommend `@cloudflare/vitest-plugin` (`^4.1.0 || ^5.0.0` Vitest; v1.4.0+ for Vitest 5) with `cloudflareTest({wrangler:{configPath}})` (https://developers.cloudflare.com/workers/testing/vitest-integration/get-started/); the old page links a "Migrate to Vitest plugin" guide for `vitest-pool-workers` (that guide URL 404s; [I] pool-workers is on its way out).

Pick: Go: synctest now, Antithesis only if a service's concurrency bugs justify $36k/yr. TS: a Quint spec plus fast-check model-based tests in the Vitest plugin, with the clock and RNG injected behind an interface [I].

### 5b. Record and replay

| Tool | Status | Notes |
|---|---|---|
| Polly.js https://github.com/Netflix/pollyjs | 372 commits, 44 issues, no dates shown, copyright 2018 | Fetch/XHR adapters. Recency unverifiable, so [I] treat as stale. |
| MSW https://github.com/mswjs/msw | Maintained (partners), 18k stars | Node/browser only, no record/replay, Workers not covered on the README. |
| nock back, go-vcr, vcrpy | Not researched | Check each repo before picking. |

Pick: no clear winner from primary sources. For the Workers pool, stub fetch via the Vitest plugin's offline CI mode (docs mention stubbing remote-only bindings like Workers AI/Vectorize).

### 5c. Cloudflare observability, flags, rollout

| Feature | Status | Detail |
|---|---|---|
| Workers Logs https://developers.cloudflare.com/workers/observability/logs/workers-logs/ | On by default for new Workers; billed per Cloudflare Observability pricing from 2026-12-01 | `[observability] enabled, head_sampling_rate`; 7-day retention; 256 KB cap; CLI `cf observability tail --worker X`; no documented logs query API on that page. |
| Traces https://developers.cloudflare.com/workers/observability/traces/ | Automatic tracing "early beta"; not on by default | `observability.traces.enabled`; DO RPC spans covered; Workflows not mentioned; 7-day retention; billable from 2026-12-01. |
| OTel export https://developers.cloudflare.com/workers/observability/exporting-opentelemetry-data/ | Available | OTLP over HTTP/JSON only (no protobuf); destinations set in dashboard; Sentry, Grafana accept both logs and traces. |
| Tail Workers https://developers.cloudflare.com/workers/observability/logs/tail-workers/ | Available (paid), no deprecation noted | `tail_consumers` plus a `tail()` handler. Page suggests Analytics Engine or OTel export for aggregation. |
| Analytics Engine https://developers.cloudflare.com/analytics/analytics-engine/ | Available (page modified 2026-04-23) | High-cardinality writes, SQL query API. |
| Flagship https://developers.cloudflare.com/flagship/ | Status not stated | Native Worker binding plus OpenFeature SDKs for TS, Python, Go, Rust. One flag API across all three languages. |
| Gradual deployments https://developers.cloudflare.com/workers/configuration/versions-and-deployments/gradual-deployments/ | Available | `wrangler versions upload` / `versions deploy` (percent split), version affinity. Durable Objects: only one version of each DO runs at a time, so migrations need `wrangler deploy`. Wrangler older than 4.131.0 can return error 10211. |

Pick: Workers Logs plus OTel export of logs and traces to the existing backend; Tail Worker only for custom sampling; Analytics Engine for invariant-violation counters. Flagship (OpenFeature, same API in TS/Go/Python) gating risky changes together with gradual deployments for the Worker, but note DOs defeat percentage rollout, so use flags there [I].

### 5d. Runtime assertions
No dedicated primary-source tool found. Pattern [I]: assert at module boundaries, emit a structured log/Analytics Engine event on violation, and alert on the count. Antithesis has an assertions SDK (not read in detail).

## Layer 6: Feedback loop

### 6a. Hermetic builds and affected tests

| Tool | Status | Fit | Gotchas |
|---|---|---|---|
| Nix (2.34.9 stable manual, https://nix.dev/manual/nix/stable/release-notes/) plus devenv (2.0 migration guides exist; blog 2026-10-28; https://devenv.sh/) | Active | Hermetic dev env plus CI parity; `devenv test` runs integration tests with processes up; builds OCI containers; 66 languages | Release date for Nix not given on page. |
| Bazel 9.3.3 (Active LTS to Dec 2028; Bazel 7 ends Dec 2026) https://bazel.build/release | Active | True affected-test selection plus remote cache | [I] Heavy for 3 languages and a small team; Nix plus per-tool caching is probably enough. |
| Vitest 5.1.2 https://vitest.dev/guide/cli.html | Active | `--changed [since]`, `vitest related --run <files>` (static imports only), `--shard i/n`, reporters json/junit | Dynamic imports are missed by `related`. |
| Go test cache | Built in | Per-package caching [I; not confirmed from a primary source page read] | |
| Repo's own `just test-changed` (AGENTS.md) | In use | Scope table already present | |

Pick: stay on Nix/devenv plus Vitest `--changed` and Go's cache; do not adopt Bazel yet.

### 6b. Evals for LLM features

| Tool | Status | Headless / output | Gotchas |
|---|---|---|---|
| promptfoo https://www.promptfoo.dev/docs/integrations/ci-cd/ | Acquired by OpenAI (post dated 2026-03-09: "open-source project will continue"; https://www.promptfoo.dev/blog/) | `promptfoo eval -c cfg -o results.json -o results.junit.xml`; `--fail-on-error`; thresholds scripted over `results.stats` | Governance risk after acquisition [I]. Exit code semantics not documented on page. |
| Braintrust https://docs.braintrust.dev/evaluate/run-in-ci.md | Commercial | `bt eval evals/ --no-input --json`; non-zero exit when eval throws; GitHub Action `braintrustdata/eval-action`; TS, Python and Go SDKs | Needs an API key/service. Offline mode not found. |
| inspect_ai https://inspect.aisi.org.uk/ | UK AISI and Meridian Labs; release date not read | `inspect eval`; `inspect log dump` (JSON), `inspect log list --json`, `inspect log schema` (https://inspect.aisi.org.uk/eval-logs.html) | Python only. CI exit-status behavior undocumented on pages read. |
| autoevals / others | Not read | | |

Pick: promptfoo if the evals are mostly prompt/output assertions in config (TS-friendly, JSON/JUnit out), with a pinned version in Nix; inspect_ai for agentic or multi-step evals in Python. Braintrust only if you want a hosted experiment history.

## Overall picks (one line each)
- State machines and protocols: Quint -> Apalache/TLC, ITF traces replayed against TS handlers.
- Concurrency: Go synctest now; fast-check scheduler for TS; Antithesis later if justified.
- Python scripts: Hypothesis plus icontract/deal (verify recency on PyPI first).
- Workers runtime: Workers Logs + OTel export, Flagship + gradual deployments, Analytics Engine for invariant counters.
- Feedback: Nix/devenv + `vitest --changed` + Go cache; promptfoo or inspect_ai for evals.

## Not verified
Rocq, nock back/go-vcr/vcrpy, runtime assertion libs, Hypothesis stateful docs, Z3/cvc5 bindings, ITF spec, TLC/Apalache exit codes, Workflows testing details, Antithesis TS support, Go test cache doc, Nix release date.
