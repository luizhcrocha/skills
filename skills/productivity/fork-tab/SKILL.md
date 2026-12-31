---
name: fork-tab
description: "Hand an idea the session drifted onto to the lane that owns it, else fork it to a fresh agent in its own Rex tab and jj workspace, or work that needs a design first to a designer, then resume. Use for /fork-tab, off-task drift, or \"spin this off\"."
argument-hint: "[the new idea, in a few words]"
---

# fork-tab

The session works on A; B came up. Give B to a fresh agent in a tab beside this one, then go back to A. Luiz invoking the skill is the yes.

1. **Name B**: the argument, else the thread the session drifted onto last. A slug of 2 to 4 kebab-case words naming the work. Can't tell A from B → ask Luiz.
2. **Owner first**: work an open lane owns goes to that lane. The start in step 5 checks it: when an open lane already changed a file B names, it stops with exit 3, makes nothing and lists that lane. Give it B: `fleet msg ask <its name> "<B, its goal, where it lands, any of B's edits in your @>"`, which restores a suspended agent with its context. Reply as in step 6 and stop. Go past it with `--past <lane>` only for separate work, or when Luiz said to fork; succeed it (`--succeeds OLD`) only when it is ended or past 150k context.
   **Crew with a task list** (`fleet me` names your crew, and `fleet task ls --crew <crew> --closed` prints a task): B with no owner (`fleet ls --grep <word> --json`; `paths` are the files a lane changed) and no design to settle is a task, not a new lane. Write its brief with step 4's sections except `where`, then `fleet task add "<B>" --brief <file> --ends landed|live:<app>|words --repo <owner>/<repo>`. The captain opens it, and only then does a lane take it. B's edits in your `@` go to a sibling change (`jj split --parallel -m "<B>" <B's paths>`) that the brief names. Reply with the task's id and stop. Luiz said to fork → step 3 all the same.
3. **Workspace**: the start makes it, on current trunk. Make it first only when your `@` holds edits of B's: `jj-fetch`, `ws-add <slug> -r 'trunk()'`, `jj squash --from @ --into <slug>@ <B's paths>`; a file both touched stays in `@`, named under `mixed`. B builds on another lane's unlanded change only when it needs it: name it with `--waits <full change id>` in step 5.
4. **Handoff**: `~/.local/state/tstack/work/<slug>/handoff.md`. Sections, each with content or `none`:
   - `goal`: B in one sentence, and the next step.
   - `where`: the workspace, its full change id once it has one, the landing bookmark.
   - `so-far`: decisions with Luiz (his words), what was tried and failed, a live lane with the same goal (`fleet ls --live`).
   - `evidence`: `file:line`, commands and their output, URLs.
   - `links`: paths only.
   - `mixed`, `not-yours` (A, in one sentence).
   - `class`: its row in [docs/models.md](../../../docs/models.md).
   - `skills`: the ones to load.
   - `end`: a repair lands and deploys by `fleet help simple-fix` (where that asks Luiz before the landing, the one request covers the deploy too). Other work: whether it may land on its own (only when Luiz said so; else with `fleet land --ask`, which asks him when it must; quote him when he asked to see it first); a release, if any, asks him only through `fleet approval request` (fleet's pool-run), never a decide first. Either way, then `work-end <slug>`, `fleet agent deliver`, `fleet suspend me`.
   - `waits`, `next`: when B is one piece of a design.
   Point at files; paste nothing a path carries; no secrets.
5. **Start**: `fleet agent start <slug> --files <path>,... --model --effort` (the class's row) `[--waits <change>] --about "<scope, one line>" --handoff <file> --opening "Continue the work in <file>."` `--files` is every file B will change, from the repo's root, or `none` when it can't name one yet. B in another repo adds `--workspace <repo>/<slug>`. B needs a design Luiz approves first → open with `/tstack:designer <file>`, on the Designer row, `--files none`. `fleet help agent start` is the manual.
6. **Back to A**: reply with the tab and handoff (or the owner and the ask), the files that moved, and A's next step. Then continue A.
