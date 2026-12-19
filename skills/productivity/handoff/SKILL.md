---
name: handoff
description: Compact the current conversation into a handoff document for another agent to pick up.
argument-hint: "What will the next session be used for?"
---

Write a handoff document summarising the current conversation so a fresh agent can continue the work. Save the document to `~/.local/state/tstack/work/<slug>/handoff.md`, with `<slug>` the work's name (its jj workspace's, when it has one), never `$TMPDIR`, `/tmp` or the scratchpad: a reboot or a suspension can wipe those before the next session starts (Luiz, 2026-11-22). The folder sits outside the repo, so the handoff never lands in a change. A handoff already there (fork-tab's) is rewritten in place.

Start the document with the date and time you wrote it, and tell the next agent that every claim was true then but may have moved on: check any state (changes, bookmarks, PRs, issues, fleet threads) before acting on it.

Include a "suggested skills" section in the document, naming which skills the next agent should call the Skill tool for.

Add a short `links` section, paths and ids only, never pasted content: the parent handoff, the design page, `notes.md` and research, each by full path, or `none`. fleet gives a session Luiz started by hand no chain, so that session also names its own session id (`$CLAUDE_CODE_SESSION_ID`) and transcript (`~/.claude/projects/*/<id>.jsonl`). A subagent names its parent's session id and its own agent id, and writes `handoff-<agent id>.md`, so it never overwrites its parent's.

With `fleet` on PATH, the handoff is also the lane's state, which its captain, a restarted session and a successor read. After writing the file, post it: `fleet lane state --owns ... --changes ... --needs ... --learned ... --next ... --prose ~/.local/state/tstack/work/<slug>/handoff.md`. Each flag is one line and repeats: `owns` what this lane alone may change (packages, files, a migration number), `changes` what it changes that other lanes rely on, `needs` what it waits on from others, `learned` at most three findings another lane should know, `next` the next step. fleet stamps the note with the workspace's commit, and refuses a crossing (`fleet msg ask <crew> --lanes`) whose asker's state carries another stamp: post the state again before a crossing whenever the workspace moved since. A starter writing a lane's handoff before it starts passes `--dir <its workspace>`.

Do not duplicate content already captured in other artifacts (specs, plans, issues, commits, diffs). Reference them by path or URL instead.

Redact any sensitive information, such as API keys, passwords, or personally identifiable information.

If the user passed arguments, treat them as a description of what the next session will focus on and tailor the doc accordingly.

If the next session must wait for something, make its first step a wait fleet can see, never "held until X" in prose: `fleet msg wait landed <full change id>` (a short id stops resolving once the change is hidden), `fleet msg wait deploy <app> --at <commit>`, or `fleet msg sub on.check.<agent>.<name> --once` for another agent's check.

The records stay. The session that finishes the work ends the folder with `work-end <slug>` (`--help` is the manual), as fork-tab's `end` does. Read its `--dry-run` list first: move a record it would remove to a `.md`, and `--remove` any client data it would keep. A folder whose work was dropped goes to tuca-mode's workspace-prune sweep.
