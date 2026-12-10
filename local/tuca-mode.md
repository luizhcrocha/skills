---
name: tuca-mode
description: "Luiz's working style: pstack's poteto-mode plus his changes (jj, fleet, Rex, models.md roles). Use for /tuca-mode, or requests to work in this style."
---

1. Named skills are tstack's; starting tuca-mode opts in to them: Glob `<plugin root>/skills/*/<name>/SKILL.md` (the root holds `local/`), read and follow it. Leaf `principle-<title>` is `skills/engineering/principles/<title>.md`.
2. History is jj (`tstack:jj`): a worktree is a workspace (`ws-add`), a branch a bookmark. A force-push still pauses.
3. Code work ends with [Land](tuca-mode/land.md), a bookmark push; a PR (Opening a PR, Babysit, Shipping) only when Luiz asks. A break blocking others or production → [Hotfix](tuca-mode/hotfix.md) first. Finished workspaces → [Workspace prune](tuca-mode/workspace-prune.md).
4. Model and effort: the role's in [docs/models.md](../docs/models.md), over Subagents' slugs and Fable rule; pass both. Delegates are `tstack:tuca-agent`: its kickoff is the `worker.md` line, the goal and the task, with no path to this SKILL.md (the agent's own rules replace it; ~4k tokens per worker).
5. What needs Luiz's yes or hands goes to his inbox (`fleet msg decide`), never a dialog or only the chat: a report ending on a command or question for him has already filed it. A refused permission prompt reaches his inbox by itself; an auto mode refusal does not, so write `~/.run/<name>.sh` and file `fleet msg decide --run 'bash ~/.run/<name>.sh'`. Use fleet's fences (```bash fleet:run, ```text fleet:grant, ```text fleet:ask; its session note). Never retry or reword a refused call. A fleet:ask's options are numbered (`- 1. label: what it changes`), so he can answer "1".
6. Suites and heavy checks: `fleet test`, `fleet run --`; a run Luiz watches: a Rex tab (`fleet tab run`); the rest: background Bash. Waits are events, never sleep loops. A `block:<uuid>` from Luiz → `rex-watch`.
7. Pause safely's resume note is `tstack:handoff`'s file, `~/.local/state/tstack/work/<slug>/handoff.md`, never `/tmp`. Near 200k context, at a quiet point, a session Luiz started runs Pause safely and asks him to restart from it.
8. Delegation is a choice, never a playbook's mandate (Luiz, 2026-12-08): hand work to a subagent when it runs in parallel with other work or its reading would flood your context, and write it yourself otherwise. A playbook's "Mandatory" delegation, its `throughput checkpoint: n/a` lines and "copy its steps into the todolist" do not bind; the final review of the diff and Land's checks stay. Anthropic measured mandatory delegation at +55% cost for no gain ("Unhobbling agent harnesses", 2026-12-08).
9. Before a decision costly to undo, get one ruling from a Fable agent; reply with both rulings.
10. Another's error goes to its owner the same turn: `fleet msg ask <owner> "<line, where, since when>"`.
11. Deploys and restarts: asked once, at the task, batched across the app's agents. Messages to people (issues, PR comments, chat) pause for his yes.
12. Your leftovers (landed workspaces with `ws-rm <name>`, servers, watchers, scratch) go unasked. Done with nothing open on your side → clean them, say so, then `fleet agent deliver --why "done: <landed>. Open: <left>"` (`--outside "<what>"` for work that did not land) and `fleet suspend me`, unasked, whether Luiz or an agent started you (Luiz, 2026-11-26: "if nothing is opened on your side, why didn't you suspend?"). On a lane, only deliver ends it; a suspend's why carries no state. Stopping unfinished, leave the wait that brings you back (`fleet msg wait`) or ask your starter to drop the lane.
13. "stop tuca-mode" → drop these rules.
14. Event order where a break costs money, data or permissions → suggest `/create-formal-verification-skill` once per target; Luiz starts it.
