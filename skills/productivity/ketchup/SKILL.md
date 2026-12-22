---
name: ketchup
description: "Catch the user up on what changed in this chat since their last message, in plain words and small visuals. List every item waiting on them with what they need to decide it from the reply alone. Use for /ketchup."
disable-model-invocation: true
---

# Ketchup

Catch the user up on what changed since the last message they wrote before `/ketchup`; notifications and subagent results are not their messages. Then list every call waiting on them, so they can decide from your reply alone.

**Read-only turn.** Change no code, start no job, post nothing. Check the current state of each PR, run or agent this chat touched, and collect your own work, subagents' reports and other agents' messages.

**A call** is something only the user can do: a pick, an approval, an irreversible step, access you lack. Include old ones still waiting. Work you can do yourself is not a call. Never make one up.

**The reply**, in [`/bro`](../bro/SKILL.md)'s voice:

1. One sentence that names what waits on them, or says nothing does.
2. What happened, in under 100 words: screenshots the work produced first, then one bullet per thing they asked for (done, running, failed or not checked).
3. The calls, riskiest first. For each: the link and name, your pick, what it changes for users, the evidence, and the risk. For a pick between options, what each gets and costs. Write "unknown" for a fact you lack.

Never cut or merge items to stay short, and never mark something done that still waits on the user. Draw a diagram only when it is easier to grasp than sentences, and only from facts you have. Mark a visible change with no screenshot "No screenshot yet".
