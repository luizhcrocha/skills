# Engineering

Skills I use daily for code work.

- **[research](./research/SKILL.md)** — A background Researcher answers a question from primary sources in one cited Markdown file; what Luiz reads of it is a page.
- **[jj](./jj/SKILL.md)** — jj rules for agents in place of Claude Code's git instructions: commit when asked after reading `jj st` (secrets, build output), stay headless (`-m`, no editors), push one bookmark forward when asked, `gh` from the main workspace, the `@name` rule, undo with `jj op revert` in a shared repo, and look into other agents' workspaces without snapshotting them.
- **[implement](./implement/SKILL.md)** — Build a spec or a piece of an approved architecture as its page says, and bring it back to Luiz when the page is wrong.
- **[architect](./architect/SKILL.md)** — The architecture step after a design Luiz approved: a page with types, signatures and module map, and a stop for his yes. Adapted from poteto's pstack.
- **[designer](./designer/SKILL.md)** — Refines one idea with Luiz before any code, on the Designer row: says the idea back, grills the design and every answer, sketches the primitives and follows the data, and validates with a quick prototype they mark. One yes approves the design and names no technology; `architect` comes next, then the build.
- **[coordinate](./coordinate/SKILL.md)** — How a captain runs its crew for Luiz: rules on crossings between its lanes (`fleet msg answer --final --binds`), drafts the crew's charter for Luiz to adopt, places new work on a member or a new lane, sends scope back to its member, and holds no work of its own: fleet refuses its landings and deploys. Each crew call starts a fresh session from the charter, the rulings and the lanes' states.
- **[prototype](./prototype/SKILL.md)** — A throwaway prototype that answers one design question, and the rounds Luiz marks on it with picasso.
- **[lang-py](./lang-py/SKILL.md)** — Luiz's Python picks and known traps, handed over at the first `.py` edit: uv for every environment, ruff and basedpyright, small worker pools.
- **[lang-go](./lang-go/SKILL.md)** — Luiz's Go picks and known traps, handed over at the first `.go` edit: JetBrains' use-modern-go for idioms, the linter each repo uses, rapid, hand-written fakes, and what bites in hum and clipse.
- **[lang-nix](./lang-nix/SKILL.md)** — Luiz's Nix rules and known traps, handed over at the first `.nix` edit: latest releases, no config applied to a real machine by an agent, clan's pins, and the VM check for the dotfiles.
- **[lang-ts](./lang-ts/SKILL.md)** — Luiz's TypeScript picks and known traps, handed over at the first `.ts` edit: Vite+, Effect 4 for new code, tests on the pool, and what bites on workerd.
- **[worktree-janitor](./worktree-janitor/SKILL.md)** — Shape a messy jj `@` into a clean, described stack through the worktree-janitor agent (split by intent down to single hunks with `jj-hunk-pick`, fixups absorbed, conflicts resolved, messages in the repo's style, empty `@` on top; siblings joined by a merge when asked), then audit it mechanically with `janitor-audit`: same final tree, nothing below the stack touched, one `jj op restore` to undo.
- **[tuca-mode](./tuca-mode/SKILL.md)** — Retired; a two-line stand-in until no open agent was started with it.
