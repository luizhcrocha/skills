---
name: worktree-janitor
description: "Shape a messy jj @ into a clean, described stack, then audit it. Use before landing or pushing, or when @ holds mixed or undescribed edits."
---

# Worktree janitor

Spawn the worktree-janitor agent on the stack, then audit what it did with `janitor-audit` (`--help` lists its checks), not by reading its report.

The scope is every revision from the nearest bookmark or immutable revision up to `@`. A caller's base revision goes as `--from <rev>` in every `janitor-audit` call. The result is one straight stack; siblings joined by a merge only when the caller asks.

1. **Start**: `janitor-audit start` in the workspace prints the start op, the scope and its revisions. Nothing but an empty `@`: already clean, say so and stop.
2. **Spawn** `tstack:worktree-janitor` with only the workspace path, the scope revset, the branch shape if asked, and the check command if the caller wants one per revision. Its rules live in the agent.
3. **Audit**: `janitor-audit check --op <start op> [--check "<cmd>"]`. Then read what code can't grade: each conflict resolution against the agent's reason, each message against its diff, and both sides of each file split by hunk. A hunk in the wrong intent, a resolution that drops a side, or a message that misdescribes its diff fails the audit too.
4. **Failed**: `janitor-audit undo --op <start op>`, which puts back this stack alone. Never `jj op restore`: it rolls back every agent's work in the repo. When undo refuses, it names what is in the way. Then spawn once more with one line per fault, and audit again. A second failure is undone and reported, not retried.
5. **Report** in plain words: the new stack (change id, subject, files, checks), each hunk split, each conflict and how it was resolved, what is left in `@`, any rerun and why, and the undo line the audit printed.
