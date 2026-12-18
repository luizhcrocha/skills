---
name: no-comments
description: "Strip narrating comments from a diff and fix what they papered over. Use before landing, or for \"no comments\", \"deslop the comments\"."
---

# No comments

Spawn Comment Sicko. Act on accepted findings.

Defer to Comment Sicko's fresh perspective.

## Scope

Use the caller's files or diff. Otherwise the default scope is the stack about to land, `jj diff -r '<landing bookmark>@origin..@'`, or `@` alone.

## Steps

1. Spawn `tstack:comment-sicko` (Agent tool, `subagent_type: tstack:comment-sicko`). Pass the scope. Pick each subagent's reasoning level for the job, per the Subagents section of the **tstack:tuca-mode** skill. Do not restate its rules.
2. Inspect its report and diff. Reject application-code edits, scope escapes, exception-protected deletions, misstated `MUST KILL` reasons, and flags that treat kept intentional code as guilty. Reshape flags on our-code surprises stay actionable. Do not restore those comments. A keep survives only with proof it is about something we cannot change. Audit missed scoped lint and TypeScript suppressions. Correctness or safety suppressions stay actionable `MUST KILL`s. Restore deletions only with exact exceptions and scoped proof. Before accepting thin `IMPORTANT` or `do not remove` kills or keeps, check the comment with `tstack:how` or `tstack:why` on its symbol. If a kill is ambiguous, do not restore. If a keep is refuted or still ambiguous, delete it. Revert and rerun one rejected report with the failure named. A rejected report's deletions come back with `jj restore`. Reject a second, report it open, and fail `/no-comments`.
3. Fix trivial accepted flags directly by deleting a dead path, dropping a parameter, or using the real API. If any fix needs a shape, run `/architect` once for the accepted set and surrounding code. Stop at the sketch. Architect shapes. Step 4 implements.
4. Implement the smallest root-cause fix in scope. Remove every named workaround. If the root cause is out of scope, land the smallest in-scope fix and report the rest open. The **fix-root-causes** and **redesign-from-first-principles** principles (**tstack:principles**) guide intent only. Neither authorizes widening the fence nor fixing instances outside it. Never bolt on symptom guards.
5. Constraint comments say `do not remove`, `do not change wording`, or `talk to X before changing`. Leave keeps about things we cannot change. Offer the cheapest in-scope type, runtime, test, or CI lint. Wait for interactive approval. Unattended and eval require caller pre-approval. If approved, encode then delete. A CI lint, or a `MUST KILL` a linter could catch, goes through `tstack:correct`. Otherwise delete, report the constraint open, and sketch out-of-scope work.
6. Deletions stay in the working copy for `tstack:worktree-janitor`. Report the deletion count, restored comments, reruns, architect sketch, fixes, encoding offers, encodings, unenforced constraints, and other open work.

## Categories and kept comments

- Every comment gets one category and its action: **Tautology** (repeats the code) and **Stale** (names code or behaviour that is gone, or cites an ADR: no repo keeps them): delete. **Excuse** (lets a hack stand): delete, and file an issue to fix the hack ([triage](../triage/SKILL.md)). **Decision Record** (a non-obvious decision): move it into a memo note (`tstack:memo`) or the change's description, then delete.
- Comments a lang-* skill requires stay, unjudged: `// SAFETY:` on a TypeScript type escape or a Rust `unsafe` block (lang-ts, lang-rust; lint `require-safety-comment-for-type-assertion`), the rule and reason beside a Python suppression, `cast` or `Any` (lang-py), the reason beside a Nix unstable or upstream pick (lang-nix).
- No lint bans comments afterwards (Luiz, 2026-12-08): a new comment is judged at the next pass like any other line, since a ban would fail the required ones above.
