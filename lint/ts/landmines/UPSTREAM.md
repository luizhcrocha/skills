# landmines (fork)

Forked from [interfere-inc/landmines](https://github.com/interfere-inc/landmines) (MIT, `LICENSE`) at `79e91992952c14b0c217b403fa416024c1929afe` and synced to `abe23a5898f9` (2026-12-09), through `[upstream.landmines]` in tstack's `upstreams.toml`: `just sync-upstream --upstream landmines` 3-way merges upstream edits into these files.

Taken: the testing plugin's five rules (2026-11-17), the 13 rules of upstream's `recommended` set that look at tests (Luiz, 2026-12-09, m76228: no-clipboard-read-text, no-cold-import-in-test, no-cold-start-in-test, no-conditional-expect, no-elapsed-time-bound, no-imported-mutation, no-parameter-branch, no-project-max-workers, no-self-container-query, no-shared-signal, no-silent-catch, no-stale-render-assertion, no-styling-class-assertion; proposed in lint/registry.toml, off in every repo until trialled), the libs they import (`allowlist`, `ast-search`, `size-policy`, `test-context`, `test-file`), and the vitest suites with `rules/rule.test-utils.ts`. Not taken: the repo-shape rules (pedantic, style, restriction: no-comments, max-*, package-*, layout/*), and `lib/test-owner.ts`.

Upstream now ships one plugin, `plugin.ts` registered as `landmines`, with category configs (3a67b75, `feat!`); it dropped `plugins/testing.ts`. Ours stays: `plugins/testing.ts`, registered as `landmines-testing`, is our own file now, so the repos that wire `landmines-testing/<rule>` keep working. A rule taken later is added to it by hand. `plugin.ts` is ours too, one line re-exporting `plugins/testing.ts`: upstream's tests load `../plugin.ts` as `landmines`, so they run here unchanged.

## Local patches

1. zod removed from `lib/allowlist.ts`, `lib/size-policy.ts`, `rules/no-fixed-sleep.ts`, `rules/no-test-doubles.ts`, `rules/no-cold-start-in-test.ts`, `rules/no-clipboard-read-text.ts` and `rules/no-cold-import-in-test.ts` (the last two used it only as a string check, now `typeof`). Oxlint already validates the rule options against each rule's `meta.schema` (built from `allowlistProperties`), so the options are read with a type assertion (`allow` and `runNow` both optional, as upstream's zod schemas have them), and the vendored plugin needs no runtime dependency beyond `@oxlint/plugins`.
2. `rules/no-fixed-sleep.ts`: the `sleep` message points at an injected clock first and at `vi.useFakeTimers()` only where no clock is injected (tstack's `lang-ts` references/testing-and-verification.md, review checklist).
3. `rules/no-test-doubles.ts`: the check on a variable typed as native `fetch` (`const transport: typeof fetch = async () => Response.json({})`) is gone, with its helper `nativeFetchType` (Luiz, 2026-12-14, m73268). Such a fake reaches the code as a parameter, which is the seam the rule asks for. Patching the global `fetch` is still reported, and so is a fake given to Knock's client. The suite's cases for it now expect no report.

## Tests

The suites spawn `lint/ts/node_modules/.bin/oxlint` and run under vitest (`lint/ts/run-tests.mjs`). One case, no-test-doubles' "enforces the rule through the repository config", lints with upstream's own `.oxlintrc.jsonc`, which is not here; the runner filters it out by name. Tests and `rule.test-utils.ts` are not vendored into repos.
