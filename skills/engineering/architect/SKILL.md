---
name: architect
description: "Sketch types, signatures and the module map from competing candidates before code, then implement against it. Use for \"architect this\", \"design this first\", \"sketch the types\", or non-trivial work."
disable-model-invocation: true
---

# Architect

Before writing code, trace every system the change touches, then sketch two different shapes for it (types, signatures, module boundaries) and pick the one where each piece of state has one owner, each task has one way to do it, and callers need to know least. Redesign instead of patching if workarounds repeat.

Speak the project's `CONTEXT.md`. Ground with `tstack:how`, and `tstack:why` when ownership or layering changes.

For a large or contested design, sketch the shapes through `tstack:arena` instead of sketching alone.

- A design Luiz approved (`tstack:designer`) goes through [FROM-DESIGN.md](FROM-DESIGN.md): the architecture is a step of its own, on a page, and stops for Luiz's yes.
- Anywhere else, no checkpoint unless asked ("architect with checkpoint"). Test first at the seams with `tstack:tdd`. The sketch may land as its own jj change.
- A change to this skill that should change how agents design runs the eval in [evals/architect](../../../evals/architect/README.md) first.
