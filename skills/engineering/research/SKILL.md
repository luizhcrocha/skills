---
name: research
description: "Research a question against primary sources, saving findings as Markdown in the repo, and as a page when Luiz reads them. Use to gather docs or API facts, or delegate reading to a background agent."
---

Spin up a **background agent** to do the research, so you keep working while it reads. Start it with a fresh context window. The background agent is a Researcher ([models.md](../../../docs/models.md)), whoever spawns it; it moves up only when the question needs judgement (contradicting sources, a trade-off to weigh).

Its job:

1. Investigate the question against **primary sources** (official docs, source code, specs, first-party APIs), not a secondary write-up of them. Follow every claim back to the source that owns it.
2. Write the findings to a single Markdown file, citing each claim's source.
3. Save it where the repo already keeps such notes; match the existing convention, and if there is none, put it somewhere sensible and say where.

The file is for agents and the record. When Luiz decides from the findings, or asked to read them, you, not the background agent, publish a page of type `brief` ([designer's PAGE.md](../designer/PAGE.md)) and give him its link, never the Markdown file.
