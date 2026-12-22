---
name: lang-ts
description: "Luiz's TypeScript tool picks and the traps his repos hit: Vite+, Effect 4, workerd, tests on the pool. Use for any TypeScript code."
paths: ["**/*.ts", "**/*.tsx", "**/*.mts", "**/*.cts"]
---

# lang-ts

A project's own pins and libraries win over these picks.

## Picks

- **Vite+** (`vp`) owns the loop: `vp check` formats, lints and type-checks; `vp test run` tests. Config lives in `vite.config.ts`. `vp toolchain` prints the Vitest, Oxlint and Oxfmt it bundles; they move with `vite-plus`.
- **Effect 4 for new code** (Luiz, 2026-09-30): a new package, service or module uses it. Existing code keeps `better-result` and Zod until it is migrated on purpose; never both in one module.
- **Latest release** of every tool: `npm view <package> version`, not the version a template or nixpkgs carries. TypeScript 7 is `typescript@7`; `@typescript/native-preview` is a stale build.
- **Tests, checks and builds run on the pool**: `fleet test`, else `fleet run --log -- <command>`. A dev server stays local; stop the one you started.
- **No `vi.mock` or `vi.spyOn`**: fakes come in through parameters, layers or bindings.
- **Lint pack**: tstack's `lint/ts`, vendored with `lint-vendor add ts`.
- Migrations, backfills, dual writes and backwards compatibility need Luiz's ask.

## Traps

- workerd refuses I/O objects built at module scope (an `AbortController`, a client), and the Worker breaks at load. Build them per request, or pin the dependency: custom-mcp-servers pins the Chat SDK at 4.38.1 for this.
- A test in Vitest's Node pool proves nothing about workerd. The pool-workers config does not read `wrangler.jsonc`: keep its `compatibilityDate` equal by hand.
- `@effect/sql-pg` on the Worker driver cannot type an empty array in `sql.in`; PGlite accepts it. Run the Postgres tier before a deploy that touches SQL.
- `@effect/vitest` 4 needs Vitest 5, so Vite+ 1.0 or later. `@oxlint/plugins` is pinned to the Oxlint that Vite+ bundles.
- Iterator helpers (`.values().map(...).toArray()`) type-check only with `lib` at `ES2025` or later.
- Each Vitest worker takes 0.5 to 1 GB: cap `test.maxWorkers` in a repo several agents test at once.
- Judge a test gate by how many files and tests ran, not by the absence of failures.
