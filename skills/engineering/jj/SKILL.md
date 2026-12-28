---
name: jj
description: "jj rules for commits, pushes, PRs and undo in colocated repos, in place of Claude Code's git instructions. Use before a commit, push, PR or undo, or to look into another agent's workspace."
---

# jj

`jj help <cmd>` is the manual; `ws-add`, `ws-rm`, `jj-fetch`, `jj-hunk-pick` and `work-end` take `--help`. A messy `@` goes to `tstack:worktree-janitor`. jj ignores git's eol filters: byte-exact files (vendored code, fixtures) get `-text` in `.gitattributes`.

## Commit

- Commit when Luiz or the skill in hand asks for it.
- Read `jj st` first: jj snapshots every file, so this is where a secret or build output shows up. Ignore it, then `jj file untrack` it, and tell Luiz about any secret.
- Match the subjects in `jj log`, with the `(Luiz, <date>)` tag for his decisions.
- An editor hangs an agent: always `-m` (`-u` on a squash that joins two descriptions), and give `split` its paths. `-i`, `jj resolve` and `jj diffedit` are Luiz's; split hunks with `jj-hunk-pick`.
- Resolve the lowest of `conflicts()` first, in a child (`jj new <rev>`), then `jj squash -u`. `jj evolog` has your side from before the rebase.

## Push

- Pushes and bookmark moves belong to the landing turn. Outside a fleet, push when asked: one bookmark by name, set to `@-` (most repos `master`), then `jj new`.
- Every commit in `<bookmark>@origin..@` ships: split unrelated work first.
- A pool's train lands your stack under new change ids, so after a `fleet land` your originals are copies: in a workspace you keep, `jj abandon <root>::<tip>`.
- `--allow-backwards` and `--all` wait for Luiz.
- A conflicted bookmark (`name??`): the landing-turn holder rebases the unpublished side onto `<bookmark>@origin`, then sets it.
- A bare `@name` in a PR, issue or comment notifies that GitHub user. Roles, placeholders and packages go in backticks: `` `@types/node` ``.

## Beside other agents

- **Undo your own work only.** The operation log is shared: `jj op restore` rolls back every workspace, and `jj undo --allow-cross-workspace` undoes another's. Use `jj op revert <your op>` or `jj restore --from <rev> <paths>`.
- Fetch with `jj-fetch`, never `jj git fetch` or plain `git fetch`: a ref git fetched by itself can take `<bookmark>@origin` back for every workspace.
- Look into another workspace from your own: `jj log -r '<workspace>@'` or `jj -R <path> --at-op=@ st`. A plain `jj st` there snapshots its files into its owner's change.
- Name changes by change id. A commit id is evidence, stale after the next rewrite.
- Before rewriting a change, run `jj log -r '<rev>+::'`: a rewrite rebases what someone stacked on it. Tell the owner.
- Remove a finished workspace with `ws-rm <name>`, run bare from outside it (no `cd` prefix, so Luiz's allow rule matches).
