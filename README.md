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
- **[jj](./skills/engineering/jj/SKILL.md)** — jj rules for agents in place of Claude Code's git instructions: read `jj st` before a commit, stay headless, what a push ships, undo only your own work in a shared repo, and look into other agents' workspaces without snapshotting them.
- **[implement](./skills/engineering/implement/SKILL.md)** — Retired; a stand-in until no open handoff names it.
- **[architect](./skills/engineering/architect/SKILL.md)** — The architecture step after a design Luiz approved: a page with types, signatures and module map. One question approves it and says whether to build now or later. Adapted from poteto's pstack.
- **[designer](./skills/engineering/designer/SKILL.md)** — Refines one idea with Luiz before any code: says the idea back, grills the design and every answer, sketches the primitives and follows the data, and validates with a quick prototype they mark. One question approves the design and says whether the architecture (`architect`) starts now or later.
- **[coordinate](./skills/engineering/coordinate/SKILL.md)** — How a captain runs its crew for Luiz: rules on crossings between its lanes (`fleet msg answer --final --binds`), drafts the crew's charter for Luiz to adopt, places new work on a member or a new lane, sends scope back to its member, and holds no work of its own: fleet refuses its landings and deploys. Each crew call starts a fresh session from the charter, the rulings and the lanes' states.
- **[prototype](./skills/engineering/prototype/SKILL.md)** — A throwaway prototype that answers one design question, and the rounds Luiz marks on it with picasso.
- **[lang-py](./skills/engineering/lang-py/SKILL.md)** — Luiz's Python picks and known traps, handed over at the first `.py` edit: uv for every environment, ruff and basedpyright, small worker pools.
- **[lang-go](./skills/engineering/lang-go/SKILL.md)** — Luiz's Go picks and known traps, handed over at the first `.go` edit: JetBrains' use-modern-go for idioms, the linter each repo uses, rapid, hand-written fakes, and what bites in hum and clipse.
- **[lang-nix](./skills/engineering/lang-nix/SKILL.md)** — Luiz's Nix rules and known traps, handed over at the first `.nix` edit: latest releases, no config applied to a real machine by an agent, clan's pins, and the VM check for the dotfiles.
- **[lang-ts](./skills/engineering/lang-ts/SKILL.md)** — Luiz's TypeScript picks and known traps, handed over at the first `.ts` edit: Vite+, Effect 4 for new code, tests on the pool, and what bites on workerd.
- **[specular-reading](./skills/engineering/specular-reading/SKILL.md)** — Specular's guided reading of one protocol for faults, in a closed container that holds only what the repo's `.specular-reading/paths` lets in and reaches only Claude; then every suspect is checked on master. About US$ 20 a run, each with Luiz's yes and sign-in.
- **[worktree-janitor](./skills/engineering/worktree-janitor/SKILL.md)** — Shape a messy jj `@` into a clean, described stack through the worktree-janitor agent, then audit it with `janitor-audit`: same final tree, nothing below the stack touched, and an undo that puts back this stack alone.
- **[tuca-mode](./skills/engineering/tuca-mode/SKILL.md)** — Retired; a two-line stand-in until no open agent was started with it.

### Productivity

General workflow tools, not code-specific.

- **[memo](./skills/productivity/memo/SKILL.md)** — One-line notes every later session reads at its start: what earns one, its scope, correcting and retiring, and answering memo's upkeep tasks.
- **[unblock](./skills/productivity/unblock/SKILL.md)** — Find what blocks a session and what it blocks: check at the source, clear it yourself first, ask the owner twice, and only then Luiz; `/heads-up` runs it, and a stalled session reaches for it.
- **[handoff](./skills/productivity/handoff/SKILL.md)** — Compact the current conversation into a handoff document in `~/.local/state/tstack/work/<slug>/`, which survives a reboot, so another agent can continue the work; in a fleet lane it also posts the lane's state (`fleet lane state`) with the document as its prose.
- **[heads-up](./skills/productivity/heads-up/SKILL.md)** — `/heads-up`: a session reports on itself: done, doing, blocked, waiting on you, and loose ends; when nothing is left it cleans up and suspends without asking.
- **[seeya](./skills/productivity/seeya/SKILL.md)** — `/seeya`: the session checks for undone work (any found waits for your answer), stops what it runs, ends its lane, cleans up and suspends with `fleet suspend me`, so `fleet resume` brings it back.
- **[fork-tab](./skills/productivity/fork-tab/SKILL.md)** — `/fork-tab [idea]`: when a session drifts from its task onto a new idea, a lane that already owns it gets it as a `fleet msg ask` (a suspended owner wakes with its context); otherwise the idea moves to a fresh agent (Opus high) in a Rex tab beside this one. Its edits move to its own jj workspace on master@origin, a handoff file names the skills to load and, for one piece of several, the next piece to open after it lands, and the session goes back to its task. Work that needs a design first ("spin this off") goes the same way to a designer tab, its handoff framing the problem: the goal as an outcome, measured evidence, Luiz's words quoted.
- **[deliver](./skills/productivity/deliver/SKILL.md)** — Put a file, page or running app in front of Luiz with a link that opens on any of his devices: `fleet page` for whatever he decides from or understands, `peek` for a file he previews with Quick Look, a tailnet URL for a running app, Taildrop for what a link can't show, an Artifact only for someone outside the tailnet.
- **[bro](./skills/productivity/bro/SKILL.md)** — `/bro` the moment a message doesn't land: the agent restates its last message like one human to another, simpler, shorter, no jargon. Adapted from poteto's pstack.
- **[ketchup](./skills/productivity/ketchup/SKILL.md)** — `/ketchup`: what changed in the chat since your last message, then every call waiting on you with what you need to decide it. From poteto's pstack.
