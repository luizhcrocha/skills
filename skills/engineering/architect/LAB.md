# The lab path

Nothing an agent, a model or a rule does reaches people before the lab has shown how well it does, and what runs keeps coming back to be beaten (Luiz, mKASXZ). Screens stay outside (mNXV83): they go to `tstack:prototype`.

**No trial runs until the new evals system is done (Luiz, mAM263).** Design and architecture go on, no run and no lab lane starts, and a part with no mark lands as today, marked not measured.

What a project's lab can do today, and where its records are, is in that project's AGENTS.md. In a project with no lab, ask Luiz once whether to try the feature in one. On a no it goes on as today, marked not measured.

## Words

- **Part**: a *primitive*, a *combination* of parts that reaches a goal, or a *custom combination*, made for one agent or job.
- **Version**: one state of a part. It names each model by its dated id, with its fallbacks.
- **Pass rule**: what a part must show, on how many examples and of what kind, and the smallest loss that counts, written before the first paid run. Its target comes from the design, its floor is what production does now, and it limits price and time.
- **Mark**: Luiz's word that a part is good, given once for each part (mCPDN6). A changed pass rule needs a new one; new examples of the same kind don't.

## The path

1. **Design.** Its parts, and each one's kind. Luiz's yes.
2. **Architecture.** For each part: its pass rule, its examples, who writes the right answers, the most it may spend. Luiz's yes covers them all.
3. **Try.** Each primitive alone, then joined. One try changes one thing, or it can't tell what did it. A joined part is scored at each step, and the step that loses most is tried next. What already runs is measured whole first, then taken apart.
4. **Mark.** The part passes its rule, and Luiz marks it. Below the target, it leaves the lab only if he says so.
5. **The version for production**, written new from the lab's (mCC2BN). It runs on the same examples and on some kept aside, and must do at least as well as the lab's (mNXV83). It passes: it may go out, and Luiz sees the result after. Worse, or can't tell: it goes to Luiz.
6. **Production.** Its runs come back to the lab whole. A weak point goes back to 3, or to 1 when the idea was wrong.

A later version, a model swap or a one-line rule enters at 3 and passes at 5, with no new mark. It is judged against the version Luiz marked, not only the one before, on the examples both ran. When too few of those remain, Luiz marks again.

## Rules

- "Can't tell" is no pass, and passing alone says nothing about joined.
- Until a part has its mark, changes to it land as today, marked not measured.
- An urgent fix may skip the lab on Luiz's yes (mCPDN6), marked not measured, with its date. The lane that made it runs it in the lab right after. Until then it is no version to beat; found worse, it goes back to Luiz.
- A model its maker changed under us is a new version nobody has measured.
- A part used in two places goes out one place at a time, each after that place passed its own rule with it.
- A small change with no saved runs to try it on goes to Luiz.
- Runs happen in the lab, never on a bench of the lane's own (mAGMS0). An eval runs only when what it tests, the step or the whole path, has its page in the lab; until then it waits (Luiz, mark m-w7blot2f on page PZC49T, and mCEV3N).
- Say the price before each run; one over US$5 asks Luiz first (mJSCZW).

## The record

Each part has one: its kind, its pass rule with the message that approved it, its comparisons, its mark, and each exception with its date. Until the project's lab can keep it, it is `parts.md` in the feature's work folder, `~/.local/state/tstack/work/<slug>/`.

Nothing stops an agent that forgets this path yet: it holds only because you follow it.
