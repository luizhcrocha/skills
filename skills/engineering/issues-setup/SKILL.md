---
name: issues-setup
description: "Index of the issue and setup skills: to-issues, triage, wizard, lang-refresh. Use to split a plan into issues, file or triage an issue, write a bash wizard for steps only a human can do, or refresh the lang-* skills."
---

# Issues and setup

The skills below are kept out of the always-present skill list; this index stands for them. Luiz still runs each one as `/tstack:<name>`, but the Skill tool refuses them to an agent, so pick the one the task needs, Read its SKILL.md and follow it as if the Skill tool had loaded it. Its folder is the base for its relative links, and a sibling it names by bare name is in this table.

| skill | what it does |
|---|---|
| [to-issues](../to-issues/SKILL.md) | Break a plan, spec or PRD into independently grabbable issues or tickets, as tracer-bullet vertical slices. |
| [triage](../triage/SKILL.md) | Triage issues through a state machine. Use to file an issue, sort incoming bugs or feature requests, or prepare issues for an AFK agent. |
| [wizard](../wizard/SKILL.md) | Generate an interactive bash wizard for steps only a human can do (provisioning, credentials, CI secrets, third-party dashboards, one-off cutovers). Not for steps the agent can do itself. |
| [lang-refresh](../lang-refresh/SKILL.md) | Refresh the lang-* skills against their sources' latest releases, as jj changes. Use for "refresh the language skills", "are the lang skills current?", a language or tool's new major release, or a scheduled run. |
