# Authoring a skill

1. Follow this repo's AGENTS.md (buckets, README entries, plugin.json). Frontmatter `name` and `description`; every linked file exists.
2. Keep only text that changes a decision. Point at sources (a CLI's `--help`, types, config) instead of copying them, so the skill cannot drift. A rule that repeats → a check or a hook (principles: encode-lessons-in-structure).
3. Structural change → tests. Design skills (`architect`, `principles`) → architect's eval first. Then Land.

**Reply:** what the skill does, the decisions, the checks run.
