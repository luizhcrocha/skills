# Architecture of an approved design

The middle of three steps: design, architecture, implementation. The design says what the thing is. Here you decide how it is structured, and Luiz approves that before any code. Work in the design's folder, `~/.local/state/tstack/work/<slug>/`; read its page and `notes.md` first, `## For the architecture` included. No product code; a fact a run can settle goes to `tstack:prototype`.

The design is fixed. When the structure can't hold one of its rules, go back to Luiz with the rule and what breaks it; never bend it here. A structure the design page already names (a host, a table, an address) is a proposal to test, not a decision.

## What it settles

- **Where it runs**: each running part, its host, what wakes it.
- **Data**: each fact's store, shape, keys and one owner; who may write it; how history and corrections are kept.
- **Interfaces and APIs**: each caller, inside or outside, its real call and a real answer, including an incomplete one; then the types and signatures at each seam.
- **Connections**: what it needs from the other cores and gives them, and through which door. Read their designs and architectures, and settle each crossing with its owner on `on.design`, or, in a crew, with the captain ([GATE.md](GATE.md)).
- **Failure**: for each part, what happens when it is down, late, or runs twice, and who finds out.
- **Modules**: the map of packages and what each hides.
- **Operation**: signals and alerts, deploy and rollback, migration from what runs today, cost.
- **Lab**, for what an agent, a model or a rule does ([LAB.md](LAB.md)): each part's pass rule, its examples, who writes the right answers, the most it may spend. They are on the page, and Luiz's yes to the architecture covers them.

Sketch two really different structures, as [SKILL.md](SKILL.md) says. Replay the design's real cases through the one you pick, one at an edge. Every number is sourced, measured or labelled a guess. An advisor (Decider, [models.md](../../../docs/models.md)) attacks it before the ask.

## The page and the yes

One page of type `page` in plain words, made as [designer/PAGE.md](../designer/PAGE.md) says. It opens with what Luiz can't see yet about the structure, with the questions shown on it. It says which cores and parts are used as they are, which are new and which change, screen or no screen (mWV50H). When Luiz tried a screen in the design, the page goes on from that screen: a press shows there what the structure changes, such as a wait, a failure or what comes back after one. What the yes gives comes before how it is built, as PAGE.md says. How it is built is folded: the real parts and what moves between them; the interfaces, each caller with its call and its answer; one real case walked through it; each choice with the alternative it beat and why; what fails and what happens then; what is not tested. A choice, a failure or a gap that could change the answer stays open to read. A choice costly to undo is a question with your recommendation, at most two a turn; list the rest, folded, as yours to veto. Then ask once, through the checker when you sit in a crew ([GATE.md](GATE.md)), naming the pieces you would open and with the next step in the same question: "Yes, build it", "Yes, build later", "Not yet". Either yes approves the architecture. On the first, follow [BUILD.md](BUILD.md) at once. When a captain holds building, ask only for the approval. "Later" ends the lane: reply with the folder and how to resume, then `fleet agent deliver --outside` and `fleet suspend me`. Never end a lane without that answer, whatever a handoff says.
