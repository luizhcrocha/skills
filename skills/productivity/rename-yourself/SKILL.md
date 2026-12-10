---
name: rename-yourself
description: "Name this session in Claude Code and its Rex tab with fleet rename me. Use for /rename-yourself, \"rename yourself\", or once the work has a name and the session has none of its own."
argument-hint: "[name]"
---

# Rename yourself

The session and its tab get the same short name, so Luiz can find the work in the Rex tab bar, in `fleet inbox` and in `claude --resume`. `fleet help rename me` is the manual.

1. **Pick the name.** Luiz's, as he wrote it. Otherwise name the work, not the tool: 2 to 4 words in kebab-case (`memo-redesign`, `rex-tab-moves`), in the repo's terms from `CONTEXT.md` when it has them.
2. **Run `fleet rename me <name>` last**, and end the turn right after: the `/rename` it types runs only when the turn ends.
3. **Report** it as done, in one line: "Named this session `<name>` (Rex tab and Claude Code)." Luiz reads it after the queued `/rename` has run, so leave out the queue and the turn. A name another agent answers to: pick another. If it refused for a draft at the prompt or no Rex pane, the line asks for the one thing left to him and nothing else: "Type `/rename <name>` to name this session."
