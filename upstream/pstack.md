# pstack

What tstack took from poteto's [pstack](https://github.com/cursor/plugins/tree/main/pstack), and why. `just upstream-review pstack` prints the packet; each review below is one change.

Seed: aaeb0ea3a0584995aa8f55ce44c6c5259414b896

## Standing rules

| rule | since | why |
|---|---|---|
| typescript-best-practices is not copied: it was merged into lang-ts by hand | 2026-09-30 | what was taken and rejected is in lang-ts's history: `references/sources.md`, before 2026-12-22 |
| lang-ts discriminates unions on `_tag`, not `kind` | 2026-09-30 | Luiz's standard (pstack merge, rejected) |
| Expected failures are typed values: no throwing parsers, no `try/catch` around persisted-JSON parses | 2026-09-30 | Luiz's standard (pstack merge, rejected) |
| No "earned" `as` after hand-written checks: parse with the schema; casts only for branding inside the parser, with a `SAFETY:` comment | 2026-09-30 | Luiz's standard (pstack merge, rejected) |
| `unknown` stays at the I/O call and goes into a schema, never a parameter narrowed with `typeof` | 2026-09-30 | anti-slop bans `unknown` parameters and runtime `typeof` (pstack merge, rejected) |
| No module mocks or spies: substitutes go through seams | 2026-09-30 | Luiz's standard (pstack merge, rejected) |
| Mutating commands reject unknown fields; only read-only vendor payloads tolerate them | 2026-09-30 | Luiz's standard (pstack merge, rejected) |
| lang-ts stays model-invocable | 2026-09-30 | tdd and the coordinator load it (pstack merge, rejected) |
| architect stays model-invocable: pstack's `disable-model-invocation` is not taken for it | 2026-12-22 | an agent starts the architecture after Luiz's yes to a design, with no slash command for him to paste (mBJEEQ) |
| comment-sicko is ours: Sonnet, jj diff scope, no history edits | 2026-09-30 | jj repos, and the agent never rewrites history |
| statechart's scripts/test and package.json stay upstream | 2026-10-30 | 3.7 MB of corpus and fuzz tests, and a fast-check devDependency |
| principles: the 23 leaves come from upstream; the index SKILL.md, Bound and Assert, Own the Nondeterminism and references/ are ours | 2026-11-16 | the extra leaves and references come from TigerBeetle (Luiz) |
| tdd is pstack's, nothing of ours kept; teach and bro are pstack's over mattpocock's (Luiz) | 2026-11-20 | one copy of each skill |
| tuca-mode came from poteto-mode; Luiz edits it by hand (Luiz) | 2026-11-20 | Cursor-era text, adapted to Claude Code and jj |
| interrogate replaces our dropped review: user-invoked, adversaries that must prove each finding with a run (Luiz) | 2026-11-20 | tstack dropped its review skill |
| show-me (/visualize) and create-skill's writing-for-agents are not taken (Luiz) | 2026-11-20 | dropped |
| codebase-design's RED-FLAGS.md came from architect's references/design-red-flags.md, gone upstream at aaeb0ea; no mapping | 2026-11-20 | deprecated with codebase-design |
| tuca-agent is ours: it reads worker.md only, with a tools allowlist (Luiz, m66759) | 2026-12-07 | poteto-agent's order to read poteto-mode's SKILL.md in full cost every worker ~4k tokens |
| reframe and no-prose are taken, user-invoked (Luiz) | 2026-12-08 | reframe: the expert words for what Luiz builds; no-prose: the unhobbling review's method as a tool |
| no-prose's link to poteto-mode's Eval playbook is unlinked | 2026-12-08 | tuca-mode has no such playbook |

## Names

| upstream | ours |
|---|---|
| poteto-mode | tstack:tuca-mode |
| typescript-best-practices | tstack:lang-ts |
| pstack-models.mdc | docs/models.md (roles) |
| generalPurpose | general-purpose |
| AskQuestion | AskUserQuestion |
| create-skill | none: tstack dropped writing-for-agents (Luiz, 2026-11-20) |
| /visualize | none: tstack dropped show-me (Luiz, 2026-11-20) |
| principle-fix-root-causes | tstack:principles |
| principle-redesign-from-first-principles | tstack:principles |
| redesign-from-first-principles | tstack:principles |
| encode-lessons-in-structure | tstack:principles |
| foundational-thinking | tstack:principles |
| laziness-protocol | tstack:principles |
| never-block-on-the-human | tstack:principles |
| prove-it-works | tstack:principles |
| separate-before-serializing-shared-state | tstack:principles |
| sequence-verifiable-units | tstack:principles |
| .cursor/skills | .claude/skills |
| poteto-agent | tstack:tuca-agent |
| Task tool | the Agent tool |
| Task subagent | an Agent subagent |
| Task spawn | an Agent spawn |
| todolist tool | TodoWrite or TaskCreate (ToolSearch loads them) |
| setup-pstack | none: models come from docs/models.md |
| Opening a PR | tuca-mode's Land (local/tuca-mode/land.md); a PR only when Luiz asks, then this playbook |
| opening-a-pr.md | local/tuca-mode/land.md, unless Luiz asked for a PR |
| worktree-cleanup | local/tuca-mode/workspace-prune.md (jj workspaces) |
| Worktree cleanup | local/tuca-mode/workspace-prune.md (jj workspaces) |
| worktree-audit.sh | none: jj workspaces, see local/tuca-mode/workspace-prune.md |
| /deslop | tstack:deslop |
| cursor-team-kit | none: tstack takes only deslop from it |
| control-ui | the repo's verify-<app> skill (tstack:create-verification-skill), else picasso or claude-in-chrome |
| control-cli | a Rex tab (`fleet tab run`) or a background Bash call |
| Cursor cloud agent | a background Agent in its own jj workspace |
| operator | Luiz |
| claude-opus-5-5-xhigh-fast | the role's model and effort in docs/models.md |
| claude-opus-5-5-high-fast | the role's model and effort in docs/models.md |
| claude-opus-5-5-medium-fast | the role's model and effort in docs/models.md |
| claude-fable-5-2-high | the Reviewer row in docs/models.md: never Fable for fan-out |
| gemini-4-neon-xhigh | none: a panel seat on another vendor is skipped |
| principle-build-the-lever | tstack:principles |
| principle-encode-lessons-in-structure | tstack:principles |
| principle-guard-the-context-window | tstack:principles |
| principle-prove-it-works | tstack:principles |
