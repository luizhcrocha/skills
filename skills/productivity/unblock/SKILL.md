---
name: unblock
description: "Find what blocks this session and what it blocks, and put each blocker in front of its owner with the action that clears it. Use when work stalls on another agent, a gate, a push or an approval, when another agent waits on this session, or for /unblock."
---

# Unblock

A **blocker** is a step one party waits on: a landing, a deploy, an answer, an approval, a gate. Its **owner** is the one party that can clear it. Look both ways: `fleet msg mailbox` has the answers you owe, `fleet msg ls --from <you>` your open asks, `fleet me` the landings you wait on. Add what the handoff waits on and what stalled outside it (a refused `fleet land` → `fleet:pool-land`, a run waiting on the pool → `fleet:pool-diagnose`).

1. **Check each at its source**, before you write it down: the commit on `<bookmark>@origin` after `jj-fetch`, the deploy's own status, the run's queue state and exit. Never the owner's promise. A step that has started is followed to where it is now (queued too long, dead, red). A cleared one is dropped.
2. **Clear it yourself first.** Find the cause, and when the fix is in reach, do it this turn: a rerun, a service you run, your own code, a stale lock, a question the repo answers. What others wait on from you, deliver now, or answer with what it waits on. `sudo` and destructive steps go to Luiz as a command.
3. **Ask the owner**, once, with the diagnosis and the exact action: `fleet msg ask <owner> --key unblock-<blocker> "..."`, which also brings back a suspended owner. Then go on with what does not depend on it, or end the turn: the answer wakes you.
4. **Next wake, check the source again.** Cleared → cancel the thread. Still blocked → ask once more with the same key, saying how long it has waited.
5. **Only then Luiz**: the blocker, its owner, since when, both asks, and your pick.

Report one line per blocker: what waits, on whom, since when, and what you did. "No blockers" when there are none.
