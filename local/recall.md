---
description: "Answer from the record what we knew, did or decided, or catch Luiz up. Use for \"what do we know about X\" or \"where did I leave off\"."
argument-hint: "[what do we know about X | catch me up (on X) (last N days)]"
---

- A second mode, Lookup ("what do we know about X", "did we decide Y"): search memo (`memo recall <words>`, `memo zoom <id>`), tape (`tape build`, `tape search <words>`, `tape zoom <id>`), `jj log -r 'description(substring-i:"<word>")'`, and fleet's threads (`fleet msg ls --all`), then answer in a few lines with every claim cited.
- Transcripts are Claude Code's: `python3 ${CLAUDE_PLUGIN_ROOT}/scripts/sessions.py list --days <N> --exclude ${CLAUDE_SESSION_ID}` lists this project's, `sessions.py digest <path>` reduces one. Never read another project's.
- An earlier session you have the id of (a handoff's, a restart summary's): `tape session <id>` prints its turns in order, the unfinished last one included, whatever project it ran in. Read it before the transcript. This is the one exception to the rule above.
- Start a catch-up from `tape search <topic>`; mine only what tape leaves unanswered, with `tstack:reader` agents ([models.md](../docs/models.md)) over batches of about 1 MB.
- The shared-record sweep is the `why` skill's investigators, for the issue tracker, chat, errors and observability only.
- Live state: `jj log -r 'trunk()..'`, `jj st`, `gh pr list --author @me` (from the main workspace), `fleet inbox`, `fleet suspended`, and the handoffs of unfinished work in `~/.local/state/tstack/work/*/`: a folder holding a file named `ended` is finished work, a record to look up and never something to resume. Status tags: `[landed <change>]` (in `trunk()`), `[pushed]`, `[in flight <change or workspace>]`, `[open PR #N]`, `[abandoned <change>]`, `[planned, not started]`.
- Resuming one session is tuca-mode's Session pickup playbook.
