---
name: grilling
description: "Grill the user relentlessly about a plan, decision or idea. Use to stress-test their thinking, or on any 'grill' phrase."
---

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round.

Ask the round in the chat, never in a dialog, ending on the last question. Give each question two to four lettered options with what each means for the user, and the recommendation by its letter with the trade-off in one plain sentence first, sources after. End with **Go with these, or which do you change?**

Format a round like so:

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs>

A. <option>: <what it means for the user>
B. <option>: <what it means for the user>

➡️ <letter>: <the trade-off in one plain sentence>. <sources>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs>

A. <option>: <what it means for the user>
B. <option>: <what it means for the user>

➡️ <letter>: <the trade-off in one plain sentence>. <sources>

**Go with these, or which do you change?**
```

Word each question so "yes" accepts your recommended answer.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent with a fresh context window to find it (fact-finding sub-agents play the Researcher role, [models.md](../../../docs/models.md)); don't ask the user for anything you could look up yourself. Don't block on it: a running exploration is an unsettled prerequisite, so only the questions downstream of it wait for the sub-agent to report; ask the rest of the frontier now. The _decisions_ are the user's: put each to them and wait.

The session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.
