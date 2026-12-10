# cursor-team-kit

What tstack took from Cursor's [cursor-team-kit](https://github.com/cursor/plugins/tree/main/cursor-team-kit), and why. `just upstream-review cursor-team-kit` prints the packet; each review below is one change.

Seed: aaeb0ea3a0584995aa8f55ce44c6c5259414b896

## Standing rules

| rule | since | why |
|---|---|---|
| Only deslop is taken, verbatim with its frontmatter (Luiz) | 2026-11-20 | the one skill tstack lacked |
| Plugin plumbing, the agents and the rules are not copied (Luiz) | 2026-11-20 | Cursor's plugin shape, not Claude Code's |
| The other skills are not copied (check-compiler-errors, control-cli, control-ui, fix-ci, fix-merge-conflicts, get-pr-comments, loop-on-ci, make-pr-easy-to-review, new-branch-and-pr, pr-review-canvas, review-and-ship, run-smoke-tests, thermo-nuclear-code-quality-review, verify-this, weekly-review, what-did-i-get-done, workflow-from-chats) (Luiz) | 2026-11-20 | Cursor- or GitHub-PR-workflow tools that tstack covers its own way |

## Names

| upstream | ours |
|---|---|
