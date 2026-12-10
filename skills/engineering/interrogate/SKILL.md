---
name: interrogate
description: "Use for \"interrogate\", \"adversarial review\", \"multi-model review\", \"challenge this\", \"stress test this code\", \"find blind spots\", or \"tear this apart\". Adversaries try to break a change or design, and only findings proven by a run survive."
disable-model-invocation: true
---

# Interrogate

Adversaries try to break a change or a design. A finding survives only when a run proves it. Report the findings. Do not apply fixes.

## Frame

The scope is what the user names. Otherwise it is `<bookmark>@origin..@`, the repo's landing bookmark, read with `jj diff`. State the intent with the **in-your-own-words** skill, from the user's message, the commits, and the PR description. Ask the user when the intent is unclear.

## Fan out

Run Phase B of the **arena** skill, with three changes. Adversaries are three Reviewer agents ([models.md](../../../docs/models.md)) on one model, each with an angle in place of a model family: security; concurrency and state; spec and tests. Each works in its own jj workspace at the stack's head (`ws-add interrogate-<n> -r @`), forgotten and removed after the report. Spawn each adversary as `general-purpose`. In place of the arena task and rationale, give each adversary the scope, the intent, and this brief:

> Break this change. Prove each finding with a run against the real code, such as a failing test or command output that shows the wrong behavior. A proof is a test or a command in the repo's own tools. No standalone attack or forging scripts: a safety classifier refused them (2026-10-16), and a refused act is never routed around. For a design or plan, run a prototype or probe the current tree. Keep repros in your own workspace. Report each finding with a title, the exact command, the output it printed, and the output the intent requires. Leave out anything you did not run. That covers style, naming, structure, and risks that need a future change to matter. No findings is a valid result.

## Verify

Verify each finding per arena Phase F by rerunning its command. Keep a finding when the output shows the failure and the failure breaks the intent. Drop the rest. Merge findings that share a root cause.

Skip arena Phases C, D, and E. Adversaries find different failures, so the verdict keeps every verified finding, not one adversary's list.

## Output

- **Intent**: the restatement.
- **Findings**: for each verified finding, the command, its output, how it breaks the intent, and the adversaries that found it. Each verified finding names `Caught by:`, the cheapest check that would have caught it (type, lint, test, property, model, none). A lint or type one is a candidate for /correct. Say "no verified findings" when none survive.
- **Dropped**: for each adversary, the count of dropped findings and why.
