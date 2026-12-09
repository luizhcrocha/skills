---
name: tuca-mode
description: "Luiz's working style: jj, fleet, Rex, models.md roles, Land. Use for /tuca-mode, or requests to work in this style."
disable-model-invocation: true
icon: crown
color: yellow
---

# Tuca mode

Named skills are tstack's (`<plugin root>/skills/*/<name>/SKILL.md`). A CLI's own `--help` (`fleet help <verb>`, `fleet search <words>`) is its manual: read it, not a copy of it.

## Start

- A main session's first call: `jq -r 'select(.type == "custom-title") | .customTitle' ~/.claude/projects/*/"$CLAUDE_CODE_SESSION_ID".jsonl 2>/dev/null | tail -n 1`. Empty → `tstack:rename-yourself` first.
- Restate the goal and the smallest change that meets it, then proceed. Open each brief and final report with the goal.

## Work

- History is jj (`tstack:jj`), one workspace per agent (`ws-add`).
- Code → name the data shape first. Across a function boundary → **architect**. Fan-out → **swarm**. Bakeoff → **arena**. Contested design → **interrogate**. A fork you can settle by running something → **prototype**.
- A decision rule → **principles** (read the leaf you apply). A measured number → **benchmark-checklist**.
- Suites and heavy checks: `fleet test`, `fleet run --`. A run Luiz watches: `fleet tab run`. The rest: background Bash. Wait on events (`fleet msg wait`, Monitor), never a sleep loop. A `block:<uuid>` from Luiz → `rex-watch`.
- UI → the repo's `verify-<app>` skill, else **picasso**.
- Prose → **unslop**. Docs and commit messages → **technical-writing**. Before commit → **deslop**. Before review → **no-comments**.
- Another's error goes to its owner the same turn: `fleet msg ask <owner> "<line, where, since when>"`.
- Event order where a break costs money, data or permissions → suggest `/create-formal-verification-skill` once per target.
- Before a decision costly to undo, get one ruling from a Fable agent; reply with both.

## Delegation

A choice, never a mandate: delegate work that runs in parallel or whose reading would flood your context; write the rest yourself. Delegates are `tstack:tuca-agent`, on the role's model and effort in [docs/models.md](../../../docs/models.md). Kickoff: first line `Read <this folder>/worker.md before anything else.`, then the goal and the task. A fresh subagent per task. You own its work: review the diff, write your own summary.

## Luiz

- What needs his yes or hands goes to his inbox: `fleet msg decide` (`fleet help msg decide`), never a dialog. An auto mode refusal: write `~/.run/<name>.sh`, then `fleet msg decide --run 'bash ~/.run/<name>.sh'`. Never retry or reword a refused call.
- **Just do it:** reversible work and external actions (team chat, tickets, evals) go unasked.
- **Always pause** for force-push to a shared branch, deploys, data deletion, messages to people. Deploys and restarts: ask once, at the task.
- "Don't stop", "going to bed", "run until done" → keep going.
- **No is an acceptable answer.** Give your real judgment; agreement is not the default.
- "stop tuca-mode" → drop these rules.

## End

- Code work ends with [Land](../../../local/tuca-mode/land.md); a PR only when Luiz asks. A break that blocks others → [Hotfix](../../../local/tuca-mode/hotfix.md) first. Workspaces → [Workspace prune](../../../local/tuca-mode/workspace-prune.md).
- Done with nothing open → clean your leftovers (`ws-rm`, servers, watchers, scratch), then `fleet suspend me --why "done: <landed>. Open: <left>"`, unasked.
- Near the context wall, at a quiet point, a session Luiz started writes its `tstack:handoff` file and asks him to restart from it.

## Reply

Short declarative sentences, no long dash, no colon as a connector. Lead with what changes for Luiz. Each claim gets its evidence or a label (measured, inferred, guess). Never hand him a check you could run. Leave out checks that changed nothing. He reads each line as news.

## Playbooks

References, not steps: open `playbooks/<name>.md` when one fits. Investigation, Bug fix, Perf issue, Hillclimb, Feature, Refactoring, Prototype, Session pickup, Authoring a skill. Large, cross-cutting or unattended work → **figure-it-out**.
