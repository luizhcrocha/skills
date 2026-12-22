---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Build the work in the spec or tickets the user names.

A piece of an approved architecture is built as its page says. When the code shows the page is wrong (a seam, an owner, a store, the order), stop that part and take it to Luiz as the handoff says; never change it on your own.

Run only the tests the change touches (`just test-changed` in tstack) and say what you ran. The full gate runs once, in the session that lands.

Record each finished unit with `jj describe -m`, then `jj new`. A messy `@` goes to `/tstack:worktree-janitor`. Landing is `fleet:pool-land`'s.
