---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it (and its spec, if any) from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

Call the Skill tool with "tdd" where possible, at pre-agreed seams.

Run typechecking regularly and single test files regularly. At the end, run only the tests the change touches: `just test-changed` in tstack, elsewhere the scoped command AGENTS.md or CLAUDE.md names (else the narrowest one: a file filter, a package). Say what you ran. The full gate runs once, in the session that lands.

Record the work as jj changes, not commits: `jj describe -m "<message>"` per finished unit, then `jj new`, so `@` ends empty; `@` holding several intents goes to `/tstack:worktree-janitor`. Pushing belongs to the Land playbook (`/tuca-mode`) or the user. In a plain git repo, commit.
