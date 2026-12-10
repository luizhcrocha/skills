---
name: automate-me
description: Refresh /tuca-mode from how Luiz actually works, mined from his recent Claude Code transcripts, as jj changes for him to review.
disable-model-invocation: true
argument-hint: "[projects to mine] [since YYYY-MM-DD]"
---

# Automate me

A guided flow for turning the user's working conventions into a skill agents will follow. There is one mode, `tuca-mode`: refresh it, never create another `-mode` skill.

This skill orchestrates two others: an inline mining pass (see step 1) and the **unslop** skill (prose discipline). It sequences them. It doesn't replace them.

## Flow

### 0. Refresh tuca-mode

There is one mode, `tuca-mode`: refresh it, never create another `-mode` skill. A refresh changes the rest of the flow:
- Step 1 mines only history since the skill was last edited (`git log -1 --format=%cI <path>`).
- Step 2 asks what's changed or missing, not what to capture from zero.
- Step 4 edits the rule's home (below) in place. Preserve sections the user hasn't contradicted. Revise ones with new evidence. Add new sections only for genuinely new rules.

### 1. Mine their history

Transcripts are Claude Code's; `${CLAUDE_PLUGIN_ROOT}/scripts/human-turns --project <path> --workspaces --since <date>` prints Luiz's own turns (`--list` counts them). The window defaults to the last change to tuca-mode. Never read another project's transcripts.

Survey recent agent conversations within that scope for recurring patterns. Miners are `tstack:reader` agents ([models.md](../../../docs/models.md)), one per batch of about 150 turns. Paraphrase: no client, person or case names. Each slice mining subagent reads the turns the parent provides, looks for the signals below, and returns a short structured list of patterns it saw with evidence pointers. Default signals worth hunting:

- Response preferences (length, tone, format, "dumb it down" corrections)
- Delegation habits (subagents, models, specialized workflows, parallelism)
- Verification posture (what "done" means, unit tests vs live repro, reviewers)
- Code and prose discipline (style, principles cited, lint/format tools)
- Process conventions (worktrees, commits, PRs, review/merge tooling)
- Meta preferences (fixing skills mid-task, proposing new ones)

Cross-check across slices before elevating a signal. Patterns seen in 2+ slices are high-confidence. Lone signals are weak and usually get dropped.

### 2. Ask the user directly

Mining misses intent that hasn't come up yet. Ask Luiz in the chat, a numbered list of the kept rules, not a question dialog.

Don't dump 20 questions.

### 3. Cluster findings

Group the combined signals into sections. Common ones (use only what applies):

- **Response style**: length, tone, format.
- **Autonomy**: how much to do without asking, MCP tool use.
- **Understand first**: which skills to reach for when scoping or investigating a change.
- **Subagents**: default, parallelism, model-to-task, specialized workflows.
- **Prose / code discipline**: principles, lint tools, style guides.
- **Review and verify**: repro posture, verification skills, live-testing tools.
- **Process**: git worktrees, commits, PRs, review/merge tooling.
- **Skills**: skill-authoring habits, fix-the-skill-first, proposing new skills.

The **tstack:tuca-mode** skill shows the shape. Read it for granularity. Don't copy its content. The user's rules are not the same as tuca-mode's.

### 4. Draft the rules in their homes

Homes for a rule: the global `CLAUDE.md` in dotfiles, tuca-mode's SKILL.md (its `## tstack` section) or one of its playbooks in `local/tuca-mode/`, a repo's `AGENTS.md`, or a structure proposal (a lint goes through `tstack:correct`).

### 5. Iterate on prose

Apply the **unslop** skill to every line.

Show the draft to the user and take feedback. Expect multiple iterations. Cut ruthlessly. A mode skill is not a manual.

### 6. Land it

Land as jj changes for review: `ws-add automate-me -r master` in tstack, `-r nix` in dotfiles. No push.

## Guardrails

- **Don't overfit to one conversation.** A preference stated once and contradicted another time is noise. Require multiple instances before codifying it.
- **Don't be clever.** Restating other skills' contents, inventing metaphors, or writing "poetic" prose for an agent reader is cost without benefit. Keep it operational.
- **Reference, don't inline.** Other skills the user relies on should appear as path references, not pasted excerpts. Same for any principle docs they maintain elsewhere.
- **Keep sections minimal.** Only add a section if the user has a specific, non-default rule there. "Communicate clearly" is not a section. "Short paragraphs. Tables when comparing options. Bullets only when items are genuinely parallel." is.
- **Name conventions generic.** Use "the user" or "the human" in imperatives, not the author's first name.
- **Don't force symmetry.** If a user has no process rules worth writing down, skip the Process section entirely.

## Evaluation

A `-mode` skill is subjective output. A test/iterate benchmark loop isn't useful here. Vibe-check with the user: does it read like them? Did it miss anything? Then ship.

Run a description-optimization loop only if the skill's trigger accuracy turns out to be a problem in practice.

## When not to use

- User wants a task-specific skill (not working conventions): a regular skill, no mining required.
- User wants to capture one narrow workflow (e.g. "how I write commit messages"). That's a regular skill, not a mode skill.
