---
name: rename-yourself
description: "Name this session in Claude Code and its Rex tab with fleet rename me. Use for /rename-yourself, \"rename yourself\", or once the work has a name and the session has none of its own."
argument-hint: "[name]"
---

# Rename yourself

The session and its tab get the same short name. Then Luiz can find the work in the Rex tab bar, in `fleet inbox` and in `claude --resume`.

## 1. Pick the name

- If Luiz gave a name, use it as he wrote it.
- If not, name the work, not the tool: 2 to 4 words in kebab-case, for example `memo-redesign` or `rex-tab-moves`. Use the repo's terms from `CONTEXT.md` when it has them.

## 2. Rename

```bash
fleet rename me <name>
```

It types `/rename <name>` into your own input box and labels your Rex tab `<name>`. Your turn is still running, so Claude Code queues the `/rename` and runs it when the turn ends; the broker sees the new name within 5 s of that, and fleet keeps the tab on Claude's name from then on. Run it last and end the turn right after it.

It refuses, exit 1, with nothing typed:

- `a draft at this session's prompt`: Luiz has typed text there that he has not sent. Ask him to run `/rename <name>`.
- `not in a Claude Code session` or `this pane was not found`: you are not in a Rex pane. Ask him to type `/rename <name>`.

## 3. Report

Luiz reads your reply after the turn ends, when the queued `/rename` has already run. So report the rename as done, in one line: "Named this session `<name>` (Rex tab and Claude Code)." Leave out the queue, the input box and the end of the turn.

The one case with something for Luiz to do is a `/rename` the command left to him. Then the line asks for it and nothing else: "Type `/rename <name>` to name this session."
