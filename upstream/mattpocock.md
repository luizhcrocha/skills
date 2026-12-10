# mattpocock

What tstack took from [mattpocock/skills](https://github.com/mattpocock/skills), and why. `just upstream-review mattpocock` prints the packet; each review below is one change.

Seed: abeeaf95660ba9e8b7c753eb38f441ca707a8823

## Standing rules

| rule | since | why |
|---|---|---|
| Repo plumbing (dotfiles, AGENTS.md, CHANGELOG.md, CLAUDE.md, LICENSE, README.md, docs, package files, scripts) and the bucket READMEs are not copied | 2026-09-30 | the bucket READMEs are ours, per AGENTS.md |
| Our repos keep CONTEXT.md and CONTEXT-MAP.md where upstream says GLOSSARY.md and GLOSSARY-MAP.md; GLOSSARY-FORMAT.md keeps upstream's file name | 2026-09-30 | our skills and repos say CONTEXT.md; the kept name lets upstream's links resolve |
| zoom-out is not copied: it was folded into how | 2026-09-30 | how covers it |
| teach keeps its GLOSSARY.md | 2026-09-26 | a divergence kept on purpose (memo 4P45Q2); teach is pstack's since 2026-11-20 |
| codebase-design runs parallel sub-agents | 2026-09-26 | a divergence kept on purpose (memo 4P45Q2); the skill is deprecated since 2026-11-20 |
| handoff stays model-invocable | 2026-09-26 | a divergence kept on purpose (memo 4P45Q2): agents hand off on their own |
| Our skills say "spec" (to-spec) | 2026-09-26 | a divergence kept on purpose (memo 4P45Q2) |
| to-issues stays ours; upstream's to-tickets commits are read against it | 2026-09-26 | to-issues was rewritten from to-tickets (memo 4P45Q2) |
| setup-luizrocha-skills keeps its wayfinding, and replaces setup-matt-pocock-skills | 2026-09-26 | a divergence kept on purpose (memo 4P45Q2) |
| CONTRIBUTING.md, SCOPE.md and skills/in-progress are not copied (Luiz) | 2026-11-09 | repo docs and drafts, not skills |
| code-review is not taken; our old review sits in skills/deprecated/review (Luiz) | 2026-11-20 | tstack dropped its review skill; interrogate (pstack) replaces it |
| codebase-design is not taken; our old copy sits in skills/deprecated/codebase-design (Luiz) | 2026-11-20 | dropped; the terms its text lists are enough |
| writing-for-agents is not taken; our old copy sits in skills/deprecated/writing-for-agents (Luiz) | 2026-11-20 | dropped |
| tdd, teach and wait-what are read from the mirror only (Luiz) | 2026-11-20 | pstack's tdd, teach and bro are ours instead |
| No ADRs: a decision goes to memo or the change's description (Luiz) | 2026-11-20 | tstack keeps no ADRs |

## Names

| upstream | ours |
|---|---|
| code-review | none: tstack dropped its review skill (Luiz, 2026-11-20) |
| codebase-design | none: tstack dropped it (Luiz, 2026-11-20); the terms the text lists are enough |
| GLOSSARY.md | CONTEXT.md |
| GLOSSARY-MAP.md | CONTEXT-MAP.md |
| setup-matt-pocock-skills | tstack:setup-luizrocha-skills |
| to-tickets | to-issues |
| zoom-out | tstack:how |
| ADR | none: tstack keeps no ADRs (Luiz, 2026-11-20); a decision goes to memo or the change's description |
| ADRs | none: tstack keeps no ADRs (Luiz, 2026-11-20); a decision goes to memo or the change's description |
| docs/adr | none: tstack keeps no ADRs (Luiz, 2026-11-20); a decision goes to memo or the change's description |
