---
name: how
description: "Explain how code works, as onboarding a senior engineer. Use for \"how does X work\", \"zoom out\", a map of an area, unfamiliar code before a change, or \"where should this live\"."
disable-model-invocation: true
---

# How

Explore the codebase to answer "how does X work?" questions.

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

Read `CONTEXT.md` first, and use its names. "Zoom out" (map the modules and callers around this) is a how question.

## 1. Explain

Spawn one Agent subagent that explores and explains in one pass. The subagent is an `Explore` agent in the Researcher role ([models.md](../../../docs/models.md)), in the background. For a subsystem that spans files or services, spawn 2 to 4 of them in one message, one per angle (entry points, data model, a boundary, failure paths), then one explainer over their findings; it moves up a role when they contradict or the question asks for design judgement ("is this the right layer"). Give it the user's question and this brief:

> You are writing an architectural explanation for a senior engineer. Explore the codebase and write an explanation that a senior engineer unfamiliar with this area could read and walk away with a solid mental model. They should understand the architecture well enough to start working in it confidently. You have read-only access to the codebase.

## 2. Present

Present the subagent's output. Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it.

A walkthrough that needs several diagrams goes on a page, put in front of Luiz through `tstack:deliver`.

A non-obvious gotcha the answer surfaces becomes a memo note when it passes memo's admission rule (`tstack:memo`).
