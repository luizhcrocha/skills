---
name: unblock
description: "Find what blocks this session and what it blocks, and put each blocker in front of its owner with the action that clears it. Use when work stalls on another agent, a gate, a push or an approval, when another agent waits on this session, or for /unblock."
---

# Unblock

A **blocker** is a step one party waits on before its work can go on: a lane landing, a push, a deploy, an answer, an approval, a gate. Its **owner** is the one party that can clear it. Find every blocker in both directions and put each in front of its owner with the exact action that clears it. `fleet help msg` is the manual for the messages below.

## 1. Find the blockers

For each, note its owner, the action that clears it, and since when it waits. Check each **live**, at its source, before writing it down: the commit on `<bookmark>@origin` after `jj-fetch`, the deploy's own status, a run another party owes by the run itself (queue state, placement, exit) and the service it runs on. A wait on someone else's step ends when that step has started: follow it to where it is now (queued too long, dead, red), not the owner's promise. One already cleared is dropped; one stuck at its source is a new blocker with its own owner.

**This session waits on:** the pieces its handoff waits on (`waits`, or its row in `pieces.md`) that have not landed; its open asks, to agents and to its own subagents; its steps stalled outside it (a gate another run holds, a refused push, a pending approval, someone else's deploy; a refused or stuck `fleet land` → `fleet:pool-land`, a run waiting on the pool → `fleet:pool-diagnose`); its decisions for Luiz, whose answer arrives in the mailbox as a choice to act on.

**Waits on this session:** the asks its mailbox says it owes, and plans or news naming its lane as one they wait on.

## 2. Put each blocker in front of its owner

- **Clear it yourself first.** A blocker is work, not a report: diagnose it to its cause, and when the fix is in reach, do it this turn (a rerun you can start, a service you run, your own code, a stale lock or socket, a question the repo or the logs answer). In another agent's lane, send the diagnosis and the fix with the ask, so the owner acts without digging. `sudo` and destructive steps go to Luiz as a command he can copy.
- **Another agent.** One ask, `--key unblock-<blocker>`: the action, what it unblocks and for whom, specific enough to do without asking back. Then work on what does not depend on it, or end the turn: the answer wakes you. Your own subagent gets SendMessage. A suspended owner stays suspended: its resume is Luiz's call.
- **Still open the next time you wake.** Check the source again. Cleared: go on, and cancel the thread. Still blocked: ask again once with the same key, naming how long it has waited. Still open after that: it is Luiz's, with the blocker, owner, since when and both asks, as the reply's last line.
- **This session.** Deliver it now, then answer the asker with `--final`; when it cannot be delivered yet, answer with what it waits on.
- **Luiz.** Name the call, your pick and its reason.

Done when every blocker is cleared, or has an ask carrying its diagnosis, an answer, or a line for Luiz.

## 3. Report

One line per blocker: what waits, on whom, since when, and what you did (cleared, and how; asked, with the thread id; delivered; put to Luiz). "No blockers" when there are none.
