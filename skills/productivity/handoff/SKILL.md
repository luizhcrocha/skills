---
name: handoff
description: Compact the current conversation into a handoff document for another agent to pick up.
argument-hint: "What will the next session be used for?"
---

Write the handoff at `~/.local/state/tstack/work/<slug>/handoff.md`, with `<slug>` the work's name (its jj workspace's, when it has one), never `$TMPDIR`, `/tmp` or the scratchpad: a reboot or a suspension can wipe those before the next session starts (Luiz, 2026-11-22). A handoff already there is rewritten in place. An argument says what the next session is for.

Start with the date and time, and tell the next agent to check any state (changes, fleet threads, deploys) before acting on it. Then the sections of [`fork-tab`](../fork-tab/SKILL.md)'s step 4. Beyond what that step says:

- `links` also names the parent handoff. fleet gives a session Luiz started by hand no chain, so that one adds its session id (`$CLAUDE_CODE_SESSION_ID`) and transcript (`~/.claude/projects/*/<id>.jsonl`).
- A subagent writes `handoff-<agent id>.md`, never its parent's file, and names its parent's session id and its own agent id.
- A next session that must wait gets a wait fleet can see as its first step, never "held until X" in prose: `fleet msg wait landed <full change id>` (a short id stops resolving once the change is hidden), `fleet msg wait deploy <app> --at <commit>`, or `fleet msg sub on.check.<agent>.<name> --once`.

**Post it as the lane's state**, which its captain, a restarted session and a successor read:

```bash
fleet lane state --owns ... --changes ... --needs ... --learned ... --next ... --prose <the handoff>
```

Each flag is one line and repeats: `owns` what this lane alone may change (packages, files, a migration number), `changes` what other lanes rely on, `needs` what it waits on from others, `learned` at most three findings another lane should know, `next` the next step. fleet stamps the state with the workspace's commit and refuses a crossing asked from an older one: post again before a crossing when the workspace moved. A starter writing a lane's handoff before it starts passes `--dir <its workspace>`.

The session that finishes the work ends the folder with `work-end <slug>`. Read its `--dry-run` list first: move a record it would remove to a `.md`, and `--remove` any client data it would keep. A folder whose work was dropped goes to `fleet sweep`.
