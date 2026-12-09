# landmines (fork)

Forked from [interfere-inc/landmines](https://github.com/interfere-inc/landmines) (MIT, `LICENSE`) at `79e91992952c14b0c217b403fa416024c1929afe` and synced to `abe23a5898f9` (2026-12-09), through `[upstream.landmines]` in tstack's `upstreams.toml`: `just sync-upstream --upstream landmines` 3-way merges upstream edits into these files.

Taken: the testing plugin's five rules, `lib/allowlist.ts`, `lib/ast-search.ts` and `lib/test-file.ts` (which `no-unsignaled-poll` imports), and the vitest suites with `rules/rule.test-utils.ts`. Not taken: every other rule, and `lib/test-owner.ts`.

Upstream now ships one plugin, `plugin.ts` registered as `landmines`, with category configs (3a67b75, `feat!`); it dropped `plugins/testing.ts`. Ours stays: `plugins/testing.ts`, registered as `landmines-testing`, is our own file now, so the repos that wire `landmines-testing/<rule>` keep working. A rule taken later is added to it by hand. `plugin.ts` is ours too, one line re-exporting `plugins/testing.ts`: upstream's tests load `../plugin.ts` as `landmines`, so they run here unchanged.

## Local patches

1. `lib/allowlist.ts` and `rules/no-fixed-sleep.ts`: zod removed. Oxlint already validates the rule options against each rule's `meta.schema` (built from `allowlistProperties`), so the options are read with a type assertion (`allow` and `runNow` both optional, as upstream's zod schemas have them), and the vendored plugin needs no runtime dependency beyond `@oxlint/plugins`.
   `rules/no-test-doubles.ts` the same: its `appFactories` option is read with a type assertion, its `meta.schema` validating it.
2. `rules/no-fixed-sleep.ts`: the `sleep` message points at an injected clock first and at `vi.useFakeTimers()` only where no clock is injected (tstack's `lang-ts` references/testing-and-verification.md, review checklist).

## Tests

The suites spawn `lint/ts/node_modules/.bin/oxlint` and run under vitest (`lint/ts/run-tests.mjs`). One case, no-test-doubles' "enforces the rule through the repository config", lints with upstream's own `.oxlintrc.jsonc`, which is not here; the runner filters it out by name. Tests and `rule.test-utils.ts` are not vendored into repos.
