---
name: prototype
description: "Build a throwaway prototype to answer a design question, and run the rounds Luiz marks on it. Use to sanity-check a state model or logic, or explore what a UI should look like."
---

# Prototype

Throwaway code that answers one question. Name it so nobody takes it for production.

- **UI**: variants on the page they would live on, behind `?variant=`, with emil's picker built verbatim: [PICKER.md](../../../upstream/emilkowalski/skills/prototype/PICKER.md). Hand over a table (variant, axis, when it is right, its cost) and let Luiz pick.
- **Logic**: one HTML file he opens, showing the full state after every action.
- **Not a measured try**: one with examples and a pass rule goes to the lab ([architect/LAB.md](../architect/LAB.md)).
- Screenshot every page with [round-check.mjs](scripts/round-check.mjs) (`node <path> --out <dir> --page <url>`, one `--page` per variant); never write a screenshot script of your own.
- A prototype Luiz marks live over several rounds follows [ROUNDS.md](ROUNDS.md).
- When he has picked, only the decision lands. The prototype stays on a bookmark of its own, never on master.
