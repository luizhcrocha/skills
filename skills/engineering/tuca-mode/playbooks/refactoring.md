# Refactoring

**The structure changes, the behavior does not.** A bug or missing feature found on the way is split out. Large or cross-cutting → **figure-it-out**.

1. Pin the behavior first: a characterization test, snapshot or equivalence harness. Typecheck is no pin.
2. Name the missing structure and the target shape (principles: model-the-domain, foundational-thinking). Across a function boundary → `architect`.
3. Subtract first: dead code, one-caller wrappers, orphan references. Then move in small steps that keep the pin green; migrate every caller and delete the old API in the same wave. Check each rename in strings and docs.
4. Prove it unchanged on the real artifact. Keep the change only if it lowers reader load. Then Land: subtraction, reshape, cleanup.

**Reply:** what changed, the pin, the proof, what was reverted.
