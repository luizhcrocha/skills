---
name: fork-tab
description: "Fork an idea the session drifted onto to a fresh tuca-mode agent in its own Rex tab and jj workspace, or work that needs a design first to a designer, then resume. Use for /fork-tab, off-task drift, or \"spin this off\"."
argument-hint: "[the new idea, in a few words]"
---

# fork-tab

The session works on A; B came up. Give B to a fresh agent in a tab beside this one, then go back to A. Luiz invoking the skill is the yes.

1. **Name B**: the argument, else the thread the session drifted onto last. A slug of 2 to 4 kebab-case words naming the work. Can't tell A from B → ask Luiz.
2. **Workspace**: `ws-add <slug> -r @-`. B's edits move there: `jj squash --from @ --into <slug>@ <B's paths>`; a file both touched stays in `@`, named under `mixed`.
3. **Handoff**: `~/.local/state/tstack/work/<slug>/handoff.md`, linked as `~/.local/state/fleet/handoffs/<slug>.md`. Sections, each with content or `none`:
   - `goal`: B in one sentence, and the next step.
   - `where`: the workspace, its full change id, the landing bookmark.
   - `so-far`: decisions with Luiz (his words), what was tried and failed, a live lane with the same goal (`fleet ls --live`).
   - `evidence`: `file:line`, commands and their output, URLs.
   - `links`: paths only.
   - `mixed`, `not-yours` (A, in one sentence).
   - `class`: its row in [docs/models.md](../../../docs/models.md).
   - `skills`: the ones to load.
   - `end`: whether it may land on its own (only when Luiz said so; else it asks him first), then `work-end <slug>`, `fleet agent deliver`, `fleet suspend me`.
   - `waits`, `next`: when B is one piece of a design.
   Point at files; paste nothing a path carries; no secrets.
4. **Start**: `fleet agent start <slug> --dir <workspace> --model --effort` (the class's row) `--about "<scope, one line>" --handoff <file> --opening "/tstack:tuca-mode Continue the work in <file>."` B needs a design Luiz approves first → open with `/tstack:designer <file>`, on the Designer row. `fleet help agent start` is the manual.
5. **Back to A**: reply with the tab and handoff, the files that moved, and A's next step. Then continue A.
