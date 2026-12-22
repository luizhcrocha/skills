# tstack

Luiz's plugin for Claude Code: how his agents work with the fleet and with him. It holds only what a model can't know on its own. General guidance on how to write code or behave was cut on 2026-12-22 and is in the repo history.

Based on [mattpocock/skills](https://github.com/mattpocock/skills). `architect`, `bro` and `ketchup` are adapted from poteto's [pstack](https://github.com/cursor/plugins/tree/main/pstack), MIT. `prototype`'s picker is adapted from Emil Kowalski's [skills](https://github.com/emilkowalski/skills), MIT.

## Quickstart (30-second setup)

1. Install the **tstack** plugin in Claude Code (from a local checkout: `claude plugin marketplace add ~/repos/luizhcrocha/skills`):

```
/plugin marketplace add luizhcrocha/skills
/plugin install tstack@tstack
```

   Other agents (Codex, Cursor, …) still install through skills.sh: `npx skills@latest add luizhcrocha/skills`. Don't pick Claude Code there, or every skill shows up twice.

2. A landed change reaches the installed plugin with `just reinstall`, which runs `fleet plugin update`: it updates the fleet and tstack marketplaces and plugins, then sends `/reload-plugins` to every idle Claude Code pane in Rex. A push reloads them on its own too: dotfiles' `fleet-plugin-follow` timer runs `fleet plugin follow` every 5 minutes, which runs the same update when this repo's or fleet's master moved and touched the plugin's files (`.claude-plugin`, `skills`, `hooks`, `agents`, `bin`, `scripts`). Without fleet, `just reinstall` updates tstack and runs `scripts/reload-plugins`, which sends `/reload-plugins` to every Claude Code pane in Rex whose input box is empty and skips one with a dialog open or unsent text. `.claude-plugin/plugin.json` sets no `version`, so Claude Code versions tstack by its commit SHA and every push to master is an update. The plugin is served from that cached copy, not from the checkout: to try an unlanded change, start a session with `claude --plugin-dir <workspace>`.

3. Optional mods, each its own plugin in this marketplace, synced from upstream through `upstreams.toml`:
   - **[prompt-jump](./mods/prompt-jump/README.md)** (`/plugin install prompt-jump@tstack`): `/jump` lists the prompts you typed this session, newest first, and scrolls the transcript to the one you pick. nickhealthy's mod (MIT), panel text in English.

## Reference

### Engineering

Skills I use daily for code work.

- **[research](./skills/engineering/research/SKILL.md)** — A background Researcher answers a question from primary sources in one cited Markdown file; what Luiz reads of it is a page.
- **[jj](./skills/engineering/jj/SKILL.md)** — jj rules for agents in place of Claude Code's git instructions: commit when asked after reading `jj st` (secrets, build output), stay headless (`-m`, no editors), push one bookmark forward when asked, `gh` from the main workspace, the `@name` rule, undo with `jj op revert` in a shared repo, and look into other agents' workspaces without snapshotting them.
- **[implement](./skills/engineering/implement/SKILL.md)** — Build a spec or a piece of an approved architecture as its page says, and bring it back to Luiz when the page is wrong.
- **[architect](./skills/engineering/architect/SKILL.md)** — The architecture step after a design Luiz approved: a page with types, signatures and module map, and a stop for his yes. Adapted from poteto's pstack.
- **[designer](./skills/engineering/designer/SKILL.md)** — Refines one idea with Luiz before any code, on the Designer row: says the idea back, grills the design and every answer, sketches the primitives and follows the data, and validates with a quick prototype they mark. One yes approves the design and names no technology; `architect` comes next, then the build.
- **[coordinate](./skills/engineering/coordinate/SKILL.md)** — How a captain runs its crew for Luiz: rules on crossings between its lanes (`fleet msg answer --final --binds`), drafts the crew's charter for Luiz to adopt, places new work on a member or a new lane, sends scope back to its member, and holds no work of its own: fleet refuses its landings and deploys. Each crew call starts a fresh session from the charter, the rulings and the lanes' states.
- **[prototype](./skills/engineering/prototype/SKILL.md)** — A throwaway prototype that answers one design question, and the rounds Luiz marks on it with picasso.
- **[lang-py](./skills/engineering/lang-py/SKILL.md)** — Luiz's Python picks and known traps, handed over at the first `.py` edit: uv for every environment, ruff and basedpyright, small worker pools.
- **[lang-go](./skills/engineering/lang-go/SKILL.md)** — Luiz's Go picks and known traps, handed over at the first `.go` edit: JetBrains' use-modern-go for idioms, the linter each repo uses, rapid, hand-written fakes, and what bites in hum and clipse.
- **[lang-nix](./skills/engineering/lang-nix/SKILL.md)** — Luiz's Nix rules and known traps, handed over at the first `.nix` edit: latest releases, no config applied to a real machine by an agent, clan's pins, and the VM check for the dotfiles.
- **[lang-ts](./skills/engineering/lang-ts/SKILL.md)** — Luiz's TypeScript picks and known traps, handed over at the first `.ts` edit: Vite+, Effect 4 for new code, tests on the pool, and what bites on workerd.
- **[worktree-janitor](./skills/engineering/worktree-janitor/SKILL.md)** — Shape a messy jj `@` into a clean, described stack through the worktree-janitor agent (split by intent down to single hunks with `jj-hunk-pick`, fixups absorbed, conflicts resolved, messages in the repo's style, empty `@` on top; siblings joined by a merge when asked), then audit it mechanically with `janitor-audit`: same final tree, nothing below the stack touched, one `jj op restore` to undo.
- **[tuca-mode](./skills/engineering/tuca-mode/SKILL.md)** — Retired; a two-line stand-in until no open agent was started with it.

### Productivity

General workflow tools, not code-specific.

- **[memo](./skills/productivity/memo/SKILL.md)** — One-line notes every later session reads at its start: what earns one, its scope, correcting and retiring, and answering memo's upkeep tasks.
- **[unblock](./skills/productivity/unblock/SKILL.md)** — find what blocks a session and what it blocks, and ask each owning agent for the action that clears it; `/heads-up` runs it, and a stalled session reaches for it.
- **[free-rein](./skills/productivity/free-rein/SKILL.md)** — `/free-rein [duration] [tell <agents>]`: give this agent free rein for a while (24h by default): it ships its finished work without asking, takes its own picks, and hands you one script with the permissions it needs; optionally it relays the same to other agents.
- **[handoff](./skills/productivity/handoff/SKILL.md)** — Compact the current conversation into a handoff document in `~/.local/state/tstack/work/<slug>/`, which survives a reboot, so another agent can continue the work; in a fleet lane it also posts the lane's state (`fleet lane state`) with the document as its prose.
- **[heads-up](./skills/productivity/heads-up/SKILL.md)** — `/heads-up`: a session reports on itself: done, doing, blocked, waiting on you, and loose ends; when nothing is left it offers cleanup, then suspends with `fleet suspend me`.
- **[bye](./skills/productivity/bye/SKILL.md)** — `/bye`: the session checks for undone work (any found waits for your answer), stops its tasks and subagents, tells work-graph and the agents that wait on it, cleans up, and closes its Rex tab.
- **[seeya](./skills/productivity/seeya/SKILL.md)** — `/seeya`: `/bye`'s wind-down, then `fleet suspend me` instead of closing, so `fleet resume` brings it back.
- **[fork-tab](./skills/productivity/fork-tab/SKILL.md)** — `/fork-tab [idea]`: when a session drifts from its task onto a new idea, a lane that already owns it gets it as a `fleet msg ask` (a suspended owner wakes with its context); otherwise the idea moves to a fresh agent (Opus high) in a Rex tab beside this one. Its edits move to its own jj workspace on master@origin, a handoff file names the skills to load and, for one piece of several, the next piece to open after it lands, and the session goes back to its task. Work that needs a design first ("spin this off") goes the same way to a designer tab, its handoff framing the problem: the goal as an outcome, measured evidence, Luiz's words quoted.
- **[deliver](./skills/productivity/deliver/SKILL.md)** — Put a file, page or running app in front of Luiz on the device he is using. It checks whether he follows from a remote Rex client, then picks the channel: `fleet page` for whatever he decides from or understands (one tailnet link that stays across versions), `peek` for a file he previews with Quick Look (Cmd+Y on the URL beside the path; Markdown, Word documents and spreadsheets served as HTML), an Artifact only for someone outside the tailnet, a tailnet URL through `tailscale serve` for a running app, Taildrop for a file he keeps.
- **[rename-yourself](./skills/productivity/rename-yourself/SKILL.md)** — `/rename-yourself [name]`: the agent names its session after the work, renames its own Rex tab with `rex window rename`, and types `/rename <name>` into its own pane through `rex send`, so the tab bar and `claude --resume` show the same name.
- **[bro](./skills/productivity/bro/SKILL.md)** — `/bro` the moment a message doesn't land: the agent restates its last message like one human to another, simpler, shorter, no jargon. Adapted from poteto's pstack.
- **[ketchup](./skills/productivity/ketchup/SKILL.md)** — `/ketchup`: what changed in the chat since your last message, then every call waiting on you with what you need to decide it. From poteto's pstack.
