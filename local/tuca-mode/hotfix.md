# Hotfix

**A break that blocks others is fixed live in minutes; the full suite runs after the release.** Luiz, 2026-11-18: "we can't keep things broken for hours because we are doing a thousand tests". A red only on your stack, or one that blocks nobody, is a Bug fix.

1. Name the red command and who it blocks; tell them you hold it (`tstack:unblock`).
2. The smallest change that turns it green. A landing caused it and the cause is not in hand in about 10 minutes → `jj revert -r <change> --onto <bookmark>@origin`. Past a function boundary or ~300 lines → revert.
3. Describe it with a body line `Hotfix: <red command>; blocked: <who>`. Light checks only (the repro red then green, the touched files' tests, typecheck, lint), then [Land](land.md) with that check as the gate.
4. Deploy (asked once, at the task), measure live that the symptom stopped, and tell the blocked lanes.
5. After the release: the full gate on the pushed commit (`fleet run -r <commit> -- <gate>`) in the background. Fix forward what it finds, or revert when its red blocks more than the break did. A revert or a fix with no test → open the root cause through Bug fix.

**Reply:** the red command and who it blocked, fix or revert, minutes to pushed and to live, the live measurement, the full gate's state.
