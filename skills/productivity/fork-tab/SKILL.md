---
name: fork-tab
description: "Fork an idea the session drifted onto to a fresh tuca-mode agent in its own Rex tab and jj workspace, or work that needs a design first to a designer, then resume. Use for /fork-tab, off-task drift, or \"spin this off\"."
argument-hint: "[the new idea, in a few words]"
---

# fork-tab

A session works on A. A new idea, B, comes up, and the session starts on B and leaves A behind. fork-tab gives B to a fresh agent in a tab beside this one, and this session goes back to A.

Luiz invoking the skill is the yes. Do not ask whether to fork.

**Needs a design.** When B is outside your task and needs a design Luiz approves before anyone builds it (several pieces, a choice only he holds), offer it in one line of your reply; "spin this off" is the yes. The handoff then carries the problem, not a solution: `goal` is the outcome for whoever is affected, never a decision to make; `evidence` is measured (what failed, where and when, logs and `file:line`, what was tried); `so-far` quotes Luiz's words. The tab runs `/tstack:designer <handoff file>` in place of tuca-mode, on the Designer row of [models.md](../../../docs/models.md). Work this session will do itself is `tstack:figure-it-out`'s.

## 1. Name B

- If Luiz passed an argument, it names B. If not, B is the thread the session drifted onto most recently.
- Choose a slug: 2 to 4 words in kebab-case that name the work, not the tool, for example `memo-dedupe`. Use lower-case letters, digits and `-`. The tab, the Claude Code session, the workspace and the handoff file all take this slug.
- When you cannot tell A from B in the conversation, ask Luiz, naming the threads you see.

Done when you have the slug, one sentence for A and one for B.

## 2. Move B's edits to their own workspace

Two agents never share one jj workspace, so B gets its own workspace, based where A is based:

```sh
ws=$(ws-add <slug> -r @-)   # <repos>/.ws/<repo>/<slug>
```

ws-add also runs the repo's `.fleet/ws-add` when it has one (devenv, venv, node_modules), so B starts ready to test.

When B has touched files, move those files out of `@` into the new workspace's change:

```sh
jj squash --from @ --into <slug>@ <B's paths>
```

- A file that both A and B edited stays in `@`. Name it in the handoff under `mixed`, so the new agent rewrites B's part of it.
- If B has no edits yet, skip the squash.
- If `jj workspace add` fails because the name is taken, append `-2`.

Done when `jj diff --summary` in `@` shows only A's files and `jj diff --summary -r <slug>@` shows only B's.

## 3. Write the handoff

Write `~/.local/state/tstack/work/<slug>/handoff.md` (`mkdir -p` the folder). It sits outside the repo, so it never lands in a change, and outside `/tmp` and the scratchpad, so a reboot or a suspension never loses it (Luiz, 2026-11-22). A handoff a designer already wrote for a piece is used where it is. Link it where fleet reads a lane's handoff, so `fleet ls`, `fleet agent show <slug>` and B's `fleet me` show its goal: `mkdir -p ~/.local/state/fleet/handoffs && ln -sfn <handoff file> ~/.local/state/fleet/handoffs/<slug>.md`. Use one section for each of these:

- `goal`: B in one sentence, and the next step.
- `where`: the workspace path, its full change id (`jj log -r <slug>@ -T change_id`), and the repo's landing bookmark. Other pieces wait on that change, so B's work lands in it: squash into it, never abandon or re-create it, or a wait on it gets no answer.
- `so-far`: decisions made with Luiz and why, what was tried, and what failed. Run `fleet ls --live`; if a live lane's WORK is B's goal or part of it, name the lane and its WORK line here, and B's first step is `fleet msg note <lane> "<slug>: about to build <X>, is it yours?"`. B builds the rest meanwhile; a refused note is a no. The trigger is the same goal, never the same files. Keep `waits` for real dependencies, and `not-yours` for the forker's own work, never another group's lane.
- `evidence`: `file:line` pointers, commands and their output, URLs.
- `links`: paths only, one line each, or `none`: the parent handoff (the one you work from), the design page, `notes.md`, the research. Each piece of a design always names the design page, `notes.md` and `pieces.md`. If Luiz started your session by hand, add your own session id and transcript (`ls ~/.claude/projects/*/$CLAUDE_CODE_SESSION_ID.jsonl`).
- `mixed`: files left in A's change that B also needs, or `none`.
- `not-yours`: A, in one sentence, so the new agent leaves it alone.
- `class`: B's row in [models.md](../../../docs/models.md)'s role table, by its task: `Implementer: tested-fix` (a fix with its repro test), `Implementer: spec-to-code` (a design Luiz approved), `Implementer: mechanical` (a sweep, rename, codemod or config edit), `Implementer` (any other code) or `Designer`. Unsure between two, take the one with the higher pair.
- `skills`: the skills the new agent should load, such as `tstack:tdd` or `tstack:lang-ts`.
- `end`: when B is done (landed, or answered): when your handoff is `work/<slug>/handoff.md`, run `work-end <slug> --dry-run` first and read its list: move a record it would remove (a `.txt` research file, say) to a `.md`, and name any client data it would keep with `--remove PATH` (repeatable); then run `work-end <slug>` with the same `--remove` flags, which keeps the records and removes the rest (a design's folder is ended by its last piece, under `next`), and leave the link `~/.local/state/fleet/handoffs/<slug>.md`; then `fleet suspend me --why "<slug> done: <one line>"`. fleet wakes the session that started you with that line, so send no note of your own. Only when `fleet agent show <slug>` names no `from` (Luiz launched you by hand), first tell the forker: `fleet msg note <this session's name> "<slug>: done, <one line>" --wake`. Leave your workspace: you run inside it, so `ws-rm` refuses it, and fleet removes it when it ends you (the prune sweep until then). Luiz starting the fork is his yes to both, so do them unasked. The broker refuses that note to a forker that is suspended or ended (exit 1, `refused: suspended` or `no-session`, nothing stored): then ask Luiz where the result goes (`fleet msg decide --question "<slug> is done (<one line>); <forker> is <its refusal>. Who gets the result?"`), send it there once he answers, and only then suspend; never suspend with that question open (Luiz, 2026-11-21: "notes refused. agents should check before sending, and ask where to send it instead").
- `waits`, optional, when B goes on only after something else happens: one command per line, each a wait fleet can see, never "held until X" in prose. B runs them as its first step and ends its turn; fleet wakes B when each one ends.
  - Another piece lands: `fleet msg wait landed <full change id>`, the id copied from that piece's `where`. A short id stops resolving once the change is hidden, so write the full 32 letters, and open B only once each piece it waits on has been opened and has its id. Step 4 passes these ids as `--waits`.
  - An app is live at a commit: `fleet msg wait deploy <app> --at <full commit>`. It also ends on a live deploy of a descendant.
  - Another agent's check ends: `fleet msg sub on.check.<agent>.<name> --once`. The agent that runs the check posts `fleet msg note on.check.<agent>.<name>.passed` or `.failed` when it ends.

  A landing or a deploy that already happened prints at once, and `sub` prints the topic's newest item, so a check that already ended shows at once.
- `next`, when B is one piece of a design: the pieces that wait on B, each with its handoff file, or `none`. After B lands, for each one: skip it when `fleet agent show <its slug>` already prints a card, and skip it while another piece it waits on (`pieces.md`) has no card or its card's `change` line lacks `landed`, since the last of them to land opens it; else `jj git fetch`, `jj new <bookmark>@origin`, and open it with this skill from step 2. When every piece in `pieces.md` shows `landed`, B is the design's last: `fleet msg note luiz "<design slug>: built, <n> pieces landed; design page <url>"`, and run its `end` on the design's folder (`work-end <design slug>`), not only B's.

Point at files. Do not paste anything a path can carry. Remove secrets.

Done when every section has content or says `none`.

## 4. Start B beside this one

Start B through fleet, from this session, so its tab opens in this Rex session right after yours and fleet books B as your lane (its `from`, waits and change):

```bash
fleet agent start <slug> --dir "$ws" --model <model> --effort <effort> --class <class> \
  --about "<what B is for>" --handoff <handoff file> \
  --opening "/tstack:tuca-mode Continue the work in <handoff file>. Run jj workspace update-stale first, then load the skills it lists." \
  --waits <full change id>   # one per `waits` line; none when B waits on nothing
```

fleet wakes you when every change B waits on has landed (B is Ready) and when B suspends done; no note from B is needed, and you never poll. `Started <slug>@<machine>`, `Already` or `Queued <slug>@<machine>` is success. `Queued` means you already run 3 lanes: B starts when one of them ends or suspends, and fleet wakes you then as for any lane, so end your turn; `fleet agent cancel <slug>` takes it back. `Refused` (exit 1) prints why: a name in use takes `-2` on the slug, as in step 2.

`--about` is B's scope in one line of at most 120 characters, the outcome its `goal` names without the next step ("Íris never repeats a refused 'boleto enviado' claim"). `fleet inbox` lists every lane by it (`i`, `I`) and `fleet agent show` prints it, so Luiz reads it to know what the lane is for. A fleet whose `fleet agent start --help` lacks `--about`: run the command without it.

`--handoff` takes the handoff's real file (it must exist), not the `~/.local/state/fleet/handoffs` link. fleet records your session as B's parent, so B reads in this order, each only if the one before does not answer: the handoff and its notes; the restart summary; `fleet agent chain`; `tape session <id>`; the transcript. A fleet whose `fleet agent start --help` lacks the flag: run the command without `--handoff`.

`<model>` and `<effort>` are the first pair of the handoff's `class` row in [models.md](../../../docs/models.md), the model in lower case (`Implementer: tested-fix` is `--model opus --effort medium`, `Implementer: mechanical` is `--model sonnet --effort medium`). `<class>` is the row's task: `tested-fix`, `spec-to-code` or `mechanical` for those Implementer rows, `other` for plain `Implementer`; a `Designer` takes no `--class`. fleet books it on B, and `fleet report classes` splits spend by it, which is how the effort trial is judged. A design opens with `/tstack:designer <handoff file>`. If Luiz names a model, use his.

No fleet-host (exit 4), or no `fleet`: give Luiz the launch in nushell instead: `cd <the path ws-add printed>; claude --name <slug> --model <model> --effort <effort> "/tstack:tuca-mode Continue the work in <handoff file>. Run jj workspace update-stale first, then load the skills it lists."`

Done when `fleet agent show <slug>` prints B's card with you as `from`, its waits and its handoff, and `rex window ls -s "$REX_SESSION"` lists `<slug>` right after your tab; or Luiz has the command.

## 5. Go back to A

Reply in three lines:

1. The tab and the handoff file.
2. The files that moved, and any that stayed under `mixed`.
3. A's next step.

Then continue with A.
