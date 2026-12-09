# Bug fix

**Every shipped line traces to runtime evidence.** A change that "might help" is a hypothesis, not a fix; revert what a refuted hypothesis motivated.

1. Reproduce it yourself on the matching surface. Ask Luiz only when you cannot reach it, and say why. No repro → synthesize the trigger or instrument until it fires.
2. Binary-search the cause: list hypotheses, take the split that cuts the most, get runtime evidence, eliminate. **why** for regression history. Confirm the mechanism before the fix.
3. The fix: across a function boundary → `architect` first. Smallest change the evidence justifies.
4. The original repro passes on the same surface. Unit tests show branches, not the bug's absence.
5. The failing repro lands before the fix when a test is cheap (**tdd**). Then Land.

**Reply:** what broke, the root cause, the fix, the repro output failing then passing.
