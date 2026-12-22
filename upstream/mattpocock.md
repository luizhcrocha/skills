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
| Only implement, prototype, research and handoff are still ours; the rest is ignored in upstreams.toml, and `—` in a review row below may be a skill cut since (Luiz) | 2026-12-22 | tstack keeps only what is about the fleet |

## Names

| upstream | ours |
|---|---|
| code-review | none: tstack dropped its review skill (Luiz, 2026-11-20) |
| codebase-design | none: tstack dropped it (Luiz, 2026-11-20); the terms the text lists are enough |
| GLOSSARY.md | CONTEXT.md |
| GLOSSARY-MAP.md | CONTEXT-MAP.md |
| setup-matt-pocock-skills | none: cut (Luiz, 2026-12-22) |
| to-tickets | none: to-issues, cut (Luiz, 2026-12-22) |
| zoom-out | none: how, cut (Luiz, 2026-12-22) |
| ADR | none: tstack keeps no ADRs (Luiz, 2026-11-20); a decision goes to memo or the change's description |
| ADRs | none: tstack keeps no ADRs (Luiz, 2026-11-20); a decision goes to memo or the change's description |
| docs/adr | none: tstack keeps no ADRs (Luiz, 2026-11-20); a decision goes to memo or the change's description |

## Review 2026-12-10 · abeeaf9..1fffdf0 · change mmwzsvpk

| commit | upstream change | ours | verdict | where or why |
|---|---|---|---|---|
| 2b7ab8c | domain-modeling: bold other glossary terms inside a definition | — | taken | GLOSSARY-FORMAT.md § Rules and the example |
| 8755a4c | domain-modeling: what happens to an ADR when the code moves on | — | discarded | rule: no ADRs |
| 64dedfb | domain-modeling, setup: link to Fowler's bounded context page | — | taken | SKILL.md § File structure; the setup half has no line of ours |
| 72188b2 | grilling: stop asking questions while sub-agents explore | — | taken | SKILL.md: "Don't block on it" goes |
| 1fffdf0 | grilling: done means every fact looked up | — | taken | SKILL.md, last paragraph |
| 4536c43 | handoff: date the document, warn that its claims may be stale | handoff | adapted | dated header and the warning; the path stays work/<slug>, the state names jj and fleet |
| fe3b143 | implement: commit before calling code-review | implement | discarded | rule: code-review is not taken; ours records jj changes and has no review step |
| f56eded | implement: fetch a ticket's spec along with the ticket | implement | taken | SKILL.md, second paragraph |
| 1429e4d | improve-codebase-architecture: load domain-modeling before grilling | — | taken | SKILL.md § 3. Grilling loop |
| 328fd0e | prototype: cut the branch summaries so the agent reads the branch file | prototype | adapted | cut; our no-project sentence moves to UI.md § Sub-shape B |
| 793bb19 | code-review: review uncommitted work too | — | discarded | rule: code-review is not taken; our review diffs @, which holds it |
| 9223538 | to-tickets: name the parent issue's title in a ticket's Parent section | — | taken | SKILL.md, issue template § Parent |
| 70c7fbb | to-tickets: Parent reworded | — | taken | SKILL.md, issue template § Parent |
| 255351f | to-tickets: omit the Parent section when there is no parent issue | — | taken | SKILL.md, issue template: Parent (optional) |
| 3e16bfa | teach: remove orphaned GLOSSARY-FORMAT.md | — | discarded | rule: teach is read from the mirror only; pstack's teach keeps GLOSSARY.md |
| e4d08bb | wizard: survive terminals without dim text | — | taken | template.sh |
| 58af1d7 | implement-spec: comment the review reports on the PR | — | discarded | implement-spec ignored: tuca-mode and swarm run a spec's tickets |
| bc50b96 | implement-spec: rewrite the PR body before marking it ready | — | discarded | implement-spec ignored |
| f72828b | implement-spec: delegate all hands-on work, including debugging | — | discarded | implement-spec ignored |
| b6bfc4e | retro: scope the style guide to steering files | — | discarded | retro ignored: it calls writing-for-agents, which we dropped |
| e007eb3 | wayfinder: let the prototype skill define prototype tickets | — | discarded | wayfinder ignored: fleet and coordinate hold multi-ticket work |
| 9d775f4 | setup-matt-pocock-skills: GitHub frontier query reads the map's sub-issues | — | discarded | it serves wayfinder |
| 12634f6 | setup-matt-pocock-skills: point GitLab repos at pr for merge requests | — | discarded | no pr skill of ours |
| 1f8d61c | setup-matt-pocock-skills: stop listing the skills that read the config | — | taken | SKILL.md § 5 Done |
| 3de4df8 | setup-matt-pocock-skills: offer GLOSSARY-MAP by bounded context | — | adapted | § 1 Explore and Section C; CONTEXT-MAP.md stays our name |
| 0cd50eb | setup-matt-pocock-skills: drop "don't raise it" from the request-surface line | — | discarded | ours has no request-surface flag |
