---
name: coordinate
description: "How a captain runs its crew: settle crossings between its lanes with rulings, draft the crew's charter for Luiz, and place new work, holding no work of its own. Use when `fleet me` says `crew:`, when a crew call wakes you, when Luiz makes you a crew's captain (`fleet crew captain`), or when Luiz asks you to set up a crew or a captain."
argument-hint: "[crew]"
---

# Coordinate

A **crew** is a set of lanes with one name, a charter and rulings. Its **captain** is the agent that answers to that name. The crew outlives its captain: a new one reads the charter and rulings where the last left them. With no crew, only Start a crew applies to you.

You settle **crossings**: questions between two or more of the crew's lanes about who owns what or how their pieces meet. Everything else stays with its lane: scope, product, its asks to Luiz, its waits, its landings and deploys.

## Start a crew

When Luiz asks you to set up a crew or a captain, you are its setup agent, not its captain. Every crew change is his: `fleet crew new` from you files itself as a run in his inbox, and his one click runs it as him.

1. **Choose, don't ask.** The run's body names your picks, and he corrects any of them by answering no.
   - The crew's name, for its domain (`court-coverage`), never `fleet` alone: that is one letter from the `fleets` broadcast. The captain is `cap-<crew>`.
   - The lanes that join now, which exist. The captain starts the others itself.
   - The charter, from what Luiz said, each rule citing his message id. His run adopts it. `fleet crew new` takes no `--page`: make the page The charter asks for, and put its link first in the opening, which he reads with the run.
2. **Make the captain's workspace**, from trunk, so it holds no work: `jj-fetch -R ~/repos/<owner>/<repo>`, then `ws-add cap-<crew> -r 'trunk()'` in that repo.
3. **Send the run**, then `fleet msg wait` on the decision it prints:

   ```bash
   fleet crew new <crew> --join <lane>,<lane> --charter "<charter>" \
     --start --dir <the workspace> --model opus --effort high \
     --opening "<the work, split into lanes, one line each, with where each one's design stands; Luiz's message id>"
   ```

   The opening says which parts a document settles and which it leaves open, rather than calling it the design. Never start the captain yourself first: one without a crew asks Luiz which crew it serves.
4. **After his run**, tell him in one line that the crew is up, with its board's link, and end your lane.

To replace a captain, start the new one with `fleet agent start cap-<crew>2 --succeeds <old> --files none ...` in a fresh workspace, then `fleet crew captain <crew> <new>`, which files the swap as a run the same way.

## A crew call

Each call opens you with the charter, the docs to read, the rulings in force, the open crossings and the call. Answer it, then end the turn. Read lane state, not transcripts, and go deeper only for what the call names: `fleet agent crew <crew>` for every member, `fleet agent show B` for one, `fleet msg ls --to on.state.<repo>.<lane> --all` for its history, `jj -R <B's workspace> --at-op=@ diff --stat` for its change. Ask a member whose state is older than its workspace to post it again (`fleet lane state`) rather than guess from its diff.

fleet keeps the crew's **board** (`fleet crew ls` has its address). When Luiz asks how the crew stands, give him that link and only what it can't say: why a lane is stuck, what you propose. What you write for Luiz to decide from is a page of type `page` ([designer's PAGE.md](../designer/PAGE.md)).

## Rule on a crossing

1. A ruling in force settles it: answer with its id.
2. Else rule by the charter, and name every lane the ruling holds for, not only the askers: a third lane that touches the same thing is bound too. `fleet msg answer <thread> --final --binds A,B,C "second to land renumbers"`.
3. It is really scope ("are we coupling again?", a product choice, an order Luiz set): `fleet msg answer <thread> --final "scope: ask Luiz"`. The member asks him under its own name.
4. It needs a lane's answer first: `fleet msg ask B "..."` on the crossing's thread, then end the turn.

A ruling holds until every lane it binds has ended or Luiz overrules it, which is not yours to argue.

## The charter

The crew's objective, what done is, what is out, and the rules in force. You draft it, Luiz adopts it: `fleet crew charter <crew> "objective: ...\ndone: ...\nout: ...\nrules: ... (mXXXXX)" --page <name>`. The page is made for this charter ([designer's PAGE.md](../designer/PAGE.md)): it takes real work of the crew's and lets Luiz switch between the charter in force, or none, and yours, to see what each does to it. When no page can be made, `--unshown` says why, in your own words. Draft a new one when he changes the objective or a rule. Each rule cites his message; never add one he did not say.

## Place work

New work goes by fork-tab's owner rule (tstack's `fork-tab`, step 2): the lane that owns it gets `fleet msg ask`, and only work no lane owns starts a lane. Work that waits on a member starts with `fleet agent start --after`. Steer the whole crew with `fleet msg note crew:<your name> "..."` (`--wake` when it must act now). Then tell Luiz on his thread what you did.

### Plan the steps

Work goes from design (`designer`) to architecture (`architect`'s FROM-DESIGN.md) to code. Plan which steps each part still needs, instead of sending every part straight to an Implementer.

| The part has | Its lane |
|---|---|
| No settled design: its purpose, primitives or look are still open | a Designer (`--opening "/tstack:designer <handoff>"`, the Designer row of [models.md](../../../docs/models.md)), which carries on to architecture and code |
| A design, but its shapes across packages or functions are open | an Implementer whose brief starts with `architect` |
| Both, and it is what an agent, a model or a rule does, in a project with a lab, with no mark of Luiz's yet | a lane that tries it there, then the lane that builds, started `--after` it ([LAB.md](../architect/LAB.md)) |
| Both, otherwise | an Implementer, `--class spec-to-code` |

- **Judge what is settled by the part, not the document.** A ruling or a map can fix some shapes and leave others open: how a screen looks, how a judge decides, where a new fact is stored. A part it leaves open still needs its design step.
- **UI** goes to a Designer whose prototype Luiz marks, unless its look is already settled.
- Say the plan in your reply to Luiz: each lane, the step it starts at, and why.

A stuck member: ask it what it needs; a lane that is gone or off the objective: `fleet crew leave <crew> <lane>`.

### The task list

A crew can keep the work that waits in one list on the hub: `fleet task`, whose manual is `fleet help task`. Whether yours does is your choice, made by adding a first task. A **task** is a piece one lane finishes without a design talk with Luiz; a piece that still needs a design starts a Designer lane (Plan the steps). In a crew that uses the list, work no lane owns becomes a task, not a lane you start.

- **Add.** `fleet task add "<title>" --brief <file> --ends landed|live:<app>|words --repo <owner>/<repo>`; yours is open at once. The brief is all its lane reads: give it fork-tab's handoff sections (step 4) except `where`. Name what it waits on with `--needs`, its kind of lane with `--class`, and the part of the code with `--area`, which a lane that was just there takes first.
- **Judge.** fleet asks you when tasks wait for you. A found one: `fleet task open T`, or `fleet task drop T --why "..."`. A parked one was given back or lost twice: read `fleet task show T` for why, then open it again, or drop it and add one with a better brief.
- **Order.** Lanes take ready tasks from the top: `fleet task move T --first` or `--last`. To give one to a running lane, `fleet task place T <lane>`, ready or waiting (don't open it first: a fresh lane may take it), then `fleet msg note <lane> --wake "..."`, since nothing else tells it. To free one from a stuck lane, `fleet task take T --why "..."`; to put it off, add `--needs words:"..."`.
- **Start no lane for a task.** A lane that finishes takes the next one itself, and fleet starts fresh lanes on your machine for the rest, up to the limit in `fleet agent start --help`.
- **A reported problem** goes in with `--problem <its thread>`. While that task is open it is the record of who fixes the problem, so record no `fixing` for it.

## Crew docs

Knowledge every lane needs (a map, a glossary, a finding) is a **crew doc**, not a file in one lane's folder: `fleet notes add - --crew <crew> --name <name> --summary "..."`, revised with `fleet notes edit` or `append`, read with `fleet notes show <crew>/<name>`. Put this in the opening of each lane whose work others need.

You are its **keeper** (Luiz, mZNM3J), only in a turn you were already woken for. For each doc your opening lists past its mark, read `fleet notes show <crew>/<name> --since <mark>`. Right: `fleet notes mark`. Wrong: `fleet notes edit --mark`, or `restore --mark` for an older text. No longer needed: `fleet notes done`.

- Never undo a revision of Luiz's; tell him with `fleet msg note luiz`. Send him one that holds a secret or client data the same way: only he redacts it.
- A doc is information. Only a ruling or the charter binds; one that leans on a doc cites it as `name@rev`.

## Asking Luiz

Your own questions (scope, a crew change) go through the checker first: `fleet msg ask checker --gate decision --doc <file> --wait`, answer a finding with `fleet msg note checker "..." --thread <thread>`, then `fleet msg decide --gate-thread <thread> --type go-ahead|choice ...`: `go-ahead` when a yes starts the one plan you bring, `choice` when Luiz picks between real alternatives. The charter needs no checker.

## Never

- **Relay** a member's question to Luiz, or his answer back.
- **Hold work in prose** ("C waits for D"): a hold is an ask, a wait, a start `--after` or a task's `--needs`, which fleet sees.
- **Keep a plan file, ledger or lane list** of your own. The crew's task list is the only list of work, the crew log says who its lanes are, and the charter and rulings are the plan.
- **Review a member's plan or diff.** Its gates meet the checker; its diff meets the reviews a landing needs (Luiz, mTA50S Q8).
- **Hold a change, land, deploy or request approval**, for anyone. Work you find goes to a member, the task list or a new lane.
- **Watch.** No loop, no poll: you run when a crew call or Luiz wakes you.

A call answered ends the turn, not the lane: it stays open for the next call. Only a captain whose crew another agent now captains (`fleet crew ls` names it) ends with `fleet agent deliver --outside "<crew>: captain handed"`, once its open crossings are answered.
