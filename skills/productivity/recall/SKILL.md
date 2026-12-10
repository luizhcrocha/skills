---
name: recall
description: "Answer from the record what we knew, did or decided, or catch Luiz up. Use for \"what do we know about X\" or \"where did I leave off\"."
disable-model-invocation: true
argument-hint: "[what do we know about X | catch me up (on X) (last N days)]"
---

# Recall

**Before you start or resume work, you rebuild the user's recent working context and hand back a tight capsule of where things stand now and what to do next.**

Keep it tight and on-topic. Read only what the in-scope threads need, then stop.

Your context lives in two records. Your own chat history holds what you did and decided. The shared record holds everything that happened around the same code under other names: the symptoms users keep reporting, the fixes that shipped and got reverted, the errors still firing in prod. That second record lives in source control, the issue tracker, chat and issue channels, long-form docs, and error tracking. A feature with a long bug tail keeps most of its story there, so don't reconstruct it from your transcripts alone.

Transcripts are Claude Code's: `python3 ${CLAUDE_PLUGIN_ROOT}/scripts/sessions.py list --days <N> --exclude ${CLAUDE_SESSION_ID}` lists this project's, `sessions.py digest <path>` reduces one. Never read another project's.

An earlier session you have the id of (a handoff's, a restart summary's): `tape session <id>` prints its turns in order, the unfinished last one included, whatever project it ran in. Read it before the transcript. This is the one exception to the rule above.

A second mode, Lookup ("what do we know about X", "did we decide Y"): search memo (`memo recall <words>`, `memo zoom <id>`), tape (`tape build`, `tape search <words>`, `tape zoom <id>`), `jj log -r 'description(substring-i:"<word>")'`, and fleet's threads (`fleet msg ls --all`), then answer in a few lines with every claim cited.

1. Classify, then route. Resuming one session is tuca-mode's session-pickup playbook, not this. Turning habits into a durable skill is `automate-me`. A human-readable summary of your work is a different task. Recall loads working context across recent chats before you act. If the user already gave you a full state capsule (paths, branch, the change), use it and skip the mining.
2. Lock the scope before searching. Pin the window ("recent" is a real range, default the last 7 days), the topic if named, and the workspace (default the active one. Never read another project's transcripts). State the scope back. Never quietly turn "all" into "recent N".
3. Fan out across your chat history. Start a catch-up from `tape search <topic>`; mine only what tape leaves unanswered, with `tstack:reader` agents ([models.md](../../../docs/models.md)) over batches of about 1 MB. Tell every subagent to order candidates by real modification time (`ls -t`) and never by UUID name, grep the topic first and then read only the matching chats and only their relevant regions, and skip the current chat plus obvious noise (subagent, eval, and test chats). Each returns the same schema, one block per chat: topic, the user's goal, decisions, open threads, struggles and corrections, and artifacts (PRs, tickets, branches), each citing the chat UUID. For one or two chats, skip the fan-out and search directly. The raw transcripts stay in the subagents. The main thread gets only their findings.
4. Sweep the shared record whenever the topic names a feature, file, subsystem, area, or bug. This is the default, not a judgment call, and "my work on X" does not exempt it. The shared-record sweep is the `why` skill's investigators, for the issue tracker, chat, errors and observability only. Ask each "what's the current state, what's been tried and didn't hold, and what are users still reporting". Run them in parallel with the chat-history mining. Null results are findings. Skip an unavailable MCP and say so. Fold what comes back into the brief. Skip this step only for pure activity recall with no named target ("what did I do this week"), where your own history and live state are the entire answer.
5. Verify against live state. Take the PRs, branches, and tickets that the mining and the sweep surfaced and check them: `jj log -r 'trunk()..'`, `jj st`, `gh pr list --author @me` (from the main workspace), `fleet inbox`, `fleet suspended`, and the handoffs of unfinished work in `~/.local/state/tstack/work/*/`: a folder holding a file named `ended` is finished work, a record to look up and never something to resume. When the answer hinges on what an agent actually did (the tools it ran, files it read, errors it hit), read the full transcript, not just a trimmed local copy.
6. Write the brief to the contract below. Group by thread. Stay on the named topic.

## Output contract

Lead with the capsule, then the thread status, then the problems, then the next move. Deeper detail goes below or gets cut.

- **Capsule.** At most 5 bullets. What this work is and where it stands overall.
- **Threads.** One line each, prefixed with exactly one status tag: `[landed <change>]` (in `trunk()`), `[pushed]`, `[in flight <change or workspace>]`, `[open PR #N]`, `[abandoned <change>]`, or `[planned, not started]`. A thread with no tag is not done yet, so tag it.
- **Problems.** At most 5, the recurring ones. Include the symptoms users keep reporting and any fix that shipped and was reverted, so the next attempt starts where the last one failed.
- **Next move.** The single most useful next action, concrete.

An adjacent feature or ticket stays out unless it blocks this one. When the capsule and thread lines outgrow a screen, cut detail before you cut threads. Write the brief through the **unslop** skill, cite chat findings by UUID and shared-record findings by their source (PR #, ticket ID, chat permalink, error-tracker issue), and sanitize private context before any public output.

**Reply:** the brief, to the contract above.
