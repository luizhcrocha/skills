# knip on troti-alpha (2026-12-08..09): the run that shaped this skill

Luiz (m73977, 2026-12-08): use and tune the tools on troti-alpha, then fold the experience into the skill and decide exactly what the gate runs.

## knip
- 6.54.0 was a day old: troti-alpha's pnpm `minimumReleaseAgeStrict` refused it; took 6.53.0. The skill's "latest release" rule must yield to a repo's release-age gate.
- A fresh workspace's `.envrc` is blocked until `direnv allow` (same content as the main checkout's).
- Untuned run: 338 files / 2,465 exports / 1,316 types / 50 binaries. Most unused files were case-analysis `tasks/**` scripts run by hand (`node tasks/x.ts`): declare them as entries. Binaries were devenv tools (jj, op, tlc, psql...): `ignoreBinaries`.
- After entries + ignores: 65 files / 1,900 exports / 1,093 types.
- fleet run's tab log keeps only the last line: emit one JSON line (or gzip|base64) to read results back.
- Of the 65 "unused files", most were real entry points knip could not see: troti-alpha declares Workers in `cloudflare.config.ts` (an `import ... with { type: "cf-worker" }`), not wrangler.toml, so knip's wrangler plugin finds nothing. Also apps' `tasks/**`, `dev/**`, `bench/**` scripts, extra `vitest.*.config.ts`, a service worker `sw.ts`, a vite alias target. Lesson: the audit must list a repo's entry-point conventions before trusting a dead-code count; a high "unused files" count first means "entries not declared".
- Real-looking findings so far: unused deps (casos: 5, lab: 6 Solid TanStack devDeps, admin, atendimento), 5 unresolved imports (`#wasm-glue` subpath, `tools/bazel/bz`).
- Fetching results: `knip --reporter json | gzip | base64 -w0` on one line, decoded locally (575 KB of JSON came back as 78 KB).
- Second pass: 26 files left. Almost all hang off Worker entries named as *strings* in `cloudflare.config.ts` (`entrypoint: "src/server/worker.ts"`, `PASS_MAIN = "./src/pass-worker.ts"`) or vite configs (`"src/testing/atendimento-entry.js"`, alias targets). knip follows imports, not strings. One file had no reference anywhere: `servers/case-analysis/src/pipeline/distinct-contents.ts` (first likely-real dead file). Lesson: per repo, grep configs for quoted `src/...` paths and declare them; a knip plugin for the `cf/config` format would remove this step (idea for upstream or a local plugin).
- Third pass (string entries declared): files 5, deps 5, devDeps 13, unlisted 30, binaries 9, unresolved 6, exports 1,620, types 1,002, duplicates 4.
  - unlisted: mostly `jsdom` (case-analysis explorer tests) and `oxc-parser` (tools/bazel/upkeep) used but not in package.json: real, cheap fixes.
  - binaries: ffmpeg/ffprobe/magick/postgres/prince called from lab tasks: devenv tools, add to ignoreBinaries.
  - unresolved: `#wasm-glue` (package imports subpath knip doesn't resolve?) and `tools/bazel/bz` (a non-TS binary run by path): check, likely ignore.
  - print-engine-lock.ts is run by path (`node .../print-engine-lock.ts`) from a test: another string entry.
  - Exports sample of 7: 6 were exported but used only in their own file (a needless `export`), 1 unused even in-file (dead). So most of the 1,620 is "too wide an API", not dead logic; `knip --fix --fix-type exports` removes such exports mechanically, but a repo-wide diff would collide with live lanes.
- With `ignoreExportsUsedInFile: true`: exports 68, types 52. So ~1,550 exports and ~950 types are needless `export`s (used in their own file only), and only 120 names are dead outright. Gate design follows: dead names fail; needless exports are a separate, lower-stakes count.
- Gate wiring: troti-alpha's landing proof is `.fleet/test` -> test-tier.ts (Bazel check targets, Bazel tests, then STEPS after Bazel: VITEST_ONLY, UPKEEP_TESTS). A repo-wide check like knip fits as one more STEP (`pnpm exec knip` at the root); it runs on the full suite only, not on a landing's targeted bisect. Generic lesson: find the proof's "after" hook or its repo-wide step list; don't invent a new tier the proof never runs.
- Cleanup judgment calls: apps/lab's @tanstack/solid-* devDeps are documented in apps/lab/README.md as a Solid 2 compatibility table; "unused" deps can be kept on purpose, so read READMEs/docs before deleting deps.
- Cleanup (one Implementer, ~20 min, 99 files, +66 / -1,721 lines): 117 of 120 dead names deleted; 2 of 4 files (2 more found to be entries named by string: `node src/...` by hand, a build task's path); 9 deps removed, 6 kept on purpose (lab's Solid 2 compatibility table, imported by computed name); jsdom + oxc-parser listed. knip misses names used as computed keys (`[TICKET_HEADER]`): keep them file-local.
- knip applies only the best-matching `workspaces` key, it does not merge keys: a per-package block must repeat the shared entries. Keep one shared block.
- Rebase onto a master moving at ~120 commits/day went clean (99 files touched); rerun knip after each rebase before landing, since others land new dead code in between.
- PGlite stood in for Postgres in `.pg` tests: the hook refused the real test-postgres script on the pool because it writes into the tree.
- Never pipe `fleet land` through `| tail`: it hides the riding/waiting lines until the land ends, so a long train looks like a dead run (2026-12-09, fleet-wake-missed's finding; cost a duplicate land).
- Landed: knip config + cleanup (cc5e5432, -1,721 lines) then the gate step (e76a4705, `pnpm exec knip` after Bazel's tests in servers/case-analysis/tasks/test-tier.ts), each rebased onto master and re-knipped right before landing.
