---
name: resolving-merge-conflicts
description: "Resolve conflicts by intent, in jj after a rebase, squash or workspace update, or in git. Use when `jj log` shows (conflict) or git stops mid-merge."
---

`jj help -k tutorial` (its Conflicts section) is the manual for jj's conflict model, its markers and the `jj new <rev>` → edit → `jj squash` recipe; `jj help -k revsets` has `conflicts()` and `files()`. In a plain git repo (no `.jj`), see [Git fallback](#git-fallback).

1. **Find the conflicts.** `jj log -r 'conflicts()'`, then `jj op log` for the operation that caused them. Work bottom-up: resolving the lowest conflicted change often clears its descendants.

2. **Write down each side's intent**, one line per side per hunk, before editing:
   - the rebased change as its author wrote it: its pre-rebase commit from `jj evolog`;
   - the destination: the changes that touched the hunk (`::<rev>- & files(...)`);
   - their PRs and tickets: `gh pr list --search <commit id> --state all`, run from the main workspace (a secondary workspace has no `.git`).

   When a side's intent is still unclear, run `tstack:why` on the hunk before guessing.

3. **Resolve each hunk by intent.** Preserve both intents where they are compatible. Where they are not, keep the side that matches the operation's goal (for a rebase, the destination's behaviour with the rebased change's intent reapplied on top) and note the trade-off. Never invent behaviour neither side had. Read the resolution's `jj diff`, then squash it with `-u` (`--use-destination-message`): without it jj asks for a combined description and a headless run hangs. Resolving in place is fine for a one-file fix; a child keeps a larger resolution reviewable.

4. **Run the repo's checks** on the resolved stack, as the repo names them: typecheck, then tests, then format. Fix a failure the resolution caused in the conflicted change (`jj squash --into <rev>` or `jj absorb`) and run them again. Done when they pass, or a failure is shown to predate the conflict.

5. **Report** each file: the two intents, what you kept, the trade-off when one side lost, the sources you read, and the check results. To undo the resolution, `jj op revert` the squash operation; `jj op restore` would roll back every other workspace's work since.

## Git fallback

In a git repo without jj, the operation stops mid-way. Find each side's intent as in step 2 (`git log --merge`, the `MERGE_HEAD`/`REBASE_HEAD` commit, `git log -- <path>`), resolve as in step 3, run the checks as in step 4, then continue the merge or rebase until it finishes. Always resolve; never `--abort`.
