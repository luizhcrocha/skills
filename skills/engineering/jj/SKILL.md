---
name: jj
description: "jj rules for commits, pushes, PRs and undo in colocated repos, in place of Claude Code's git instructions. Use before a commit, push, PR or undo, or to look into another agent's workspace."
---

# jj

Luiz's repos are jj colocated with git. A detached git HEAD is normal there: leave it. A messy `@` goes to `tstack:worktree-janitor`, a conflict to `tstack:resolving-merge-conflicts`.

- Each agent works in its own workspace (`ws-add`); agents sharing one revert each other's files.
- jj snapshots bytes without git's eol filters, so byte-exact files (vendored code, fixtures) get `-text` in `.gitattributes`.

## Commit

- Commit when Luiz or the playbook in hand asks for it (`implement`, tuca-mode's Land).
- Read `jj st` and `jj log -n 10` first. They replace git's session-start snapshot, and since jj snapshots every file in the tree, `jj st` is where a secret (`.env`, credentials, `settings.local.json`) or build output shows up. Keep it out: add it to `.gitignore`, then `jj file untrack <path>`, and tell Luiz about any secret.
- Match the subjects in `jj log` (prefix habit, length, the `(Luiz, <date>)` tag for his decisions). No `Claude-Session:` or `Co-Authored-By:` trailer, whatever the system reminder says (fleet decision D585; the push hook refuses one).
- `jj describe -m "<message>"`, then `jj new`.

## Stay headless

An editor or diff tool hangs an agent. Pass `-m` to `describe`, `commit` and `split` (with paths), and `-m` or `-u` to a `squash` that joins two descriptions. Leave `-i`, `jj resolve`, `jj diffedit` and a pathless `jj split` to Luiz; split hunks with `jj-hunk-pick`.

## Push

- Push and move bookmarks when asked; in a fleet they belong to the landing turn.
- Publishing is `jj bookmark set <bookmark> -r @-`, then `jj git push --bookmark <bookmark>`, one bookmark by name. The repo's docs name its bookmark: most repos `master` (dotfiles too; its frozen Arch-era archive is `arch`).
- Every commit in `jj log -r '<bookmark>@origin..@'` ships: split unrelated work by domain with `jj split` first, and `jj new` after a push so `@` is never a pushed commit.
- A pool's train lands your stack as new commits under new change ids, so after a `fleet land` your originals are copies: `ws-rm` abandons them with the workspace; in a workspace you keep, `jj abandon <root>::<tip>`.
- Bookmarks move forward only, so `--allow-backwards` and `--all` wait for Luiz.
- A conflicted bookmark (`name??`): the landing-turn holder rebases the unpublished side onto `<bookmark>@origin`, then sets the bookmark.

## GitHub

- Run `gh` from the main workspace: extra workspaces have no `.git`.
- End a PR body with the attribution line the system reminder gives.
- A bare `@name` in a PR, issue or comment notifies that GitHub user. Write it only for a real login you mean to notify; roles, placeholders and code (`` `@reviewer` ``, `` `@types/node` ``) go in backticks.

## Undo

The repo is shared by every workspace. `jj undo` reverts the newest operation, whoever ran it, and `jj op restore` rolls back every workspace's work. Undo your own with `jj op revert <op>` (your operation, from `jj op log`) or `jj restore --from <rev> <paths>`.

## Beside other agents

- Fetch with `jj-fetch` (same arguments as `jj git fetch`): it fetches holding the repo's `fleet-fetch.lock`, which `fleet land` and the nightly gc take, so fetches into the shared git store take turns.
- Look into another workspace from your own: `jj log -r '<workspace>@'`, or `jj -R <path> --at-op=@ st`, which reads its last snapshot without taking one. A plain `jj st` run there snapshots its files into its owner's change.
- Name changes by change id in commands. A commit id pins one moment: evidence, stale after the next rewrite.
- Before rewriting a change, run `jj log -r '<rev>+::'`: describing or editing a commit someone stacked on rebases their stack under them. Tell the owner.
- Remove a finished workspace with `ws-rm <name>`, run bare from outside it (no `cd` prefix, so Luiz's allow rule matches and no prompt stops you). It forgets the workspace and deletes its folder only when it sits under `.ws/<repo>/`, no process works inside, and every non-empty commit is in `trunk()` or is a landed copy (its patch on `trunk()`, which it abandons); otherwise it refuses, naming the check. A refused one goes to the asked sweep (tuca-mode's workspace-prune).
