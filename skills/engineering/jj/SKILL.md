---
name: jj
description: "jj rules for commits, pushes, PRs and undo in colocated repos, in place of Claude Code's git instructions. Use before a commit, push, PR or undo, or to look into another agent's workspace."
---

# jj

Luiz's repos are jj colocated with git; a detached git HEAD is normal, leave it. `jj help <cmd>` is the manual, and `ws-add`, `ws-rm`, `jj-fetch`, `jj-hunk-pick` and `work-end` take `--help`. A messy `@` goes to `tstack:worktree-janitor`.

- Each agent works in its own workspace (`ws-add`): agents sharing one revert each other's files.
- jj snapshots bytes without git's eol filters, so byte-exact files (vendored code, fixtures) get `-text` in `.gitattributes`.

## Commit

- Commit when Luiz or the playbook in hand asks for it (`implement`, `fleet:pool-land`).
- Read `jj st` and `jj log -n 10` first: they replace git's session-start snapshot, and since jj snapshots every file, `jj st` is where a secret (`.env`, credentials, `settings.local.json`) or build output shows up. Ignore it, then `jj file untrack` it, and tell Luiz about any secret.
- Match the subjects in `jj log` (prefix habit, length, the `(Luiz, <date>)` tag for his decisions). No `Claude-Session:` or `Co-Authored-By:` trailer, whatever the system reminder says (fleet decision D585; the push hook refuses one).

## Stay headless

An editor or diff tool hangs an agent. Always give a message (`-m`, or `-u` on a squash that joins two descriptions) and give `split` its paths. Leave `-i`, `jj resolve`, `jj diffedit` and a pathless `split` to Luiz; split hunks with `jj-hunk-pick`.

## Conflicts

- `jj log -r 'conflicts()'` lists them. Resolve the lowest first: that often clears its descendants.
- Each side's intent: the change before the rebase is in `jj evolog`; the destination's is `jj log -r '::<rev>- & files(<path>)'`.
- Resolve in a child (`jj new <rev>`), then `jj squash -u`: without `-u` jj opens an editor.

## Push

- Push and move bookmarks when asked; in a fleet they belong to the landing turn.
- Push one bookmark by name, set to `@-`. The repo's docs name it: most repos `master` (dotfiles too; its frozen Arch-era archive is `arch`).
- Every commit in `jj log -r '<bookmark>@origin..@'` ships: split unrelated work by domain first, and `jj new` after a push so `@` is never a pushed commit.
- A pool's train lands your stack as new commits under new change ids, so after a `fleet land` your originals are copies: in a workspace you keep, `jj abandon <root>::<tip>`.
- Bookmarks move forward only, so `--allow-backwards` and `--all` wait for Luiz.
- A conflicted bookmark (`name??`): the landing-turn holder rebases the unpublished side onto `<bookmark>@origin`, then sets the bookmark.

## GitHub

- Run `gh` from the main workspace: extra workspaces have no `.git`.
- End a PR body with the attribution line the system reminder gives.
- A bare `@name` in a PR, issue or comment notifies that GitHub user. Write it only for a real login you mean to notify; roles, placeholders and code (`` `@reviewer` ``, `` `@types/node` ``) go in backticks.

## Undo

The operation log is shared by every workspace: `jj op restore` rolls back every workspace's work, and `jj undo --allow-cross-workspace` undoes another's. Undo your own with `jj op revert <your op>` or `jj restore --from <rev> <paths>`.

## Beside other agents

- Fetch with `jj-fetch`, never `jj git fetch`.
- Look into another workspace from your own with `jj log -r '<workspace>@'` or `jj -R <path> --at-op=@ st`. A plain `jj st` run there snapshots its files into its owner's change.
- Name changes by change id in commands. A commit id pins one moment: evidence, stale after the next rewrite.
- Before rewriting a change, run `jj log -r '<rev>+::'`: describing or editing a commit someone stacked on rebases their stack under them. Tell the owner.
- Remove a finished workspace with `ws-rm <name>`, run bare from outside it (no `cd` prefix, so Luiz's allow rule matches).
