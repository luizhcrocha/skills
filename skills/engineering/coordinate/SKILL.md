---
name: coordinate
description: "How a captain runs its crew: settle crossings between its lanes with rulings, draft the crew's charter for Luiz, and place new work, holding no work of its own. Use when `fleet me` says `crew:`, when a crew call wakes you, when Luiz makes you a crew's captain (`fleet crew captain`), or when Luiz asks you to set up a crew or a captain."
argument-hint: "[crew]"
---

# Coordinate

A **crew** is a set of lanes on the hub with one name, a charter and rulings. Its **captain** is the agent Luiz names to answer to that name (`fleet crew new <crew> --captain A`, `fleet crew captain <crew> A`). The crew owns its charter and rulings and outlives its captain; a new captain reads them where the last one left them. With no crew you are an ordinary agent, and only Start a crew applies to you.

You settle **crossings**: questions between two or more of the crew's lanes about who owns what or how their pieces meet. Everything else stays with its lane: scope, product, its asks to Luiz, its waits, its landings and deploys.

## Start a crew

When Luiz asks you to set up a crew or a captain, you are its setup agent, not its captain. You choose everything and send him one run. Every crew change is his. `fleet crew new` from you makes no change: it checks the whole crew with the hub's crew log as his, then files itself as a run in his inbox, and his one click runs it as him.

1. **Choose, don't ask.** Pick each of these from the work in front of you. The run's body names them, and he corrects any of them by answering no.
   - The crew's name. Name it for its domain (`court-coverage`), never `fleet` alone, since that is one letter from the `fleets` broadcast.
   - The captain's name, `cap-<crew>`, the default. fleet refuses a captain named the same as its crew.
   - The lanes that join now. These are lanes that exist. The captain starts new lanes itself, and each joins the crew at its start.
   - The charter, from what Luiz said, each rule citing his message id. His run adopts it, so it is in force with no second touch.
2. **Make the captain's workspace**, from trunk, so it holds no work: `jj -R ~/repos/<owner>/<repo> git fetch`, then `ws-add cap-<crew> -r 'trunk()'` in that repo, which prints its folder.
3. **Send the run.** Its usage is `fleet help crew new`:

   ```bash
   fleet crew new <crew> --join <lane>,<lane> --charter "<charter>" \
     --start --dir <the workspace> --model opus --effort high \
     --opening "<the work, split into lanes, one line each, with where each one's design stands; Luiz's message id>"
   ```

   The opening names the work and its sources; the captain plans each lane's steps (Place work). Say which parts a document settles and which it leaves open, rather than calling it the design.

   It prints the decision's id; `fleet msg wait` on it. A refusal (a lane in another crew, a crew that exists) comes back to you now, not to Luiz. Never start the captain yourself first. A captain without a crew asks Luiz which crew it serves, and a name he dislikes costs a second agent and a second swap.
4. **After his run**, check `fleet crew ls`, tell him the crew is up in one line with the link to its board (What Luiz sees), and end your lane. From then on the captain owns the crew, its charter and its lanes.

To replace a captain, start the new one with `fleet agent start cap-<crew>2 --succeeds <old> ...` in a fresh workspace (or use the name he gave), then run `fleet crew captain <crew> <new>`: from you it files the swap as a run for Luiz, the same way.

## Each call starts fresh

fleet wakes you on a **crew call**: an ask to the crew's name, a stuck member, the crew's last end, a wait on a dropped lane. Past a short quiet gap, each call starts a new session whose opening is `/tstack:coordinate <crew>`, then the charter, the docs past their keeper mark (Crew docs), the rulings in force, the open crossings, and the call with its thread; past its cap it says what it cut. A call that comes while you run joins your session. Read `fleet agent crew <crew>` for the members' states and ages, and nothing else before you know what the call needs. Answer the call, then end the turn.

## Read

Read lane state, not transcripts. Go deeper only for what the call names.

| What | Command |
|---|---|
| The crew: charter, captain, each member's state, its age and next step, open crossings, rulings in force | `fleet agent crew <crew>` |
| One lane's state history (owns, changes, needs, learned, next, prose) | `fleet msg ls --to on.state.<repo>.<lane> --all` |
| One member's lane card: its starter, handoff, goal, waits, change | `fleet agent show B` |
| What B changed | `jj log -r 'B@'` and `jj -R <B's workspace> --at-op=@ diff --stat` from your own workspace (tstack's `jj`, Beside other agents), never a plain `jj st` there |

A lane state older than its workspace is stale: fleet refuses that lane's crossings until it posts a new one (`fleet lane state`, tstack's `handoff`). Ask the member for it rather than guessing from its diff.

## What Luiz sees

fleet keeps a **board** for each crew and feeds it: its lanes, what waits on him, the pages they made. Its address is the `board` line under the crew in `fleet crew ls`. A lane's Next there is its own lane state: ask a lane whose Next is out of date to post it again (`fleet lane state`). When he asks how the crew stands, give him that link and only what the board can't say: why a lane is stuck, what you propose. Never keep a page or a file of the crew's state yourself. What you write for him to decide from is a page like any lane's ([designer's PAGE.md](../designer/PAGE.md)), never a Markdown file.

## Rule on a crossing

A crossing is an ask to the crew's name that names the other lanes it crosses (`fleet msg ask <crew> --lanes B,C "..."`). fleet refuses an ask to the crew that names no other lane of it.

1. Read the lanes' states and the rulings in force. A ruling already in force that settles it: answer with its id.
2. Rule by the charter. Name every lane the ruling holds for, not only the askers: a third lane that touches the same thing is bound too. `fleet msg answer <thread> --final --binds A,B,C "second to land renumbers"`.
3. A crossing that is really scope ("are we coupling again?", a product choice, an order Luiz set) is not yours: `fleet msg answer <thread> --final "scope: ask Luiz"`. The member asks him under its own name; you never raise its question yourself.
4. A crossing that needs a lane's answer first: `fleet msg ask B "..."` on the crossing's thread, then end the turn. The answer is a new call that carries the thread.

A ruling holds until every lane it binds has ended, or until Luiz overrules it with a note on its thread; `fleet agent crew` shows the newest. A ruling that goes against the charter is Luiz's to overrule, not yours to argue.

## The charter

The charter is the crew's objective, what done is, what is out, and the rules in force, each rule citing the Luiz message it comes from. You draft it; Luiz adopts it: `fleet crew charter <crew> "objective: ...\ndone: ...\nout: ...\nrules: ... (mXXXXX)"`. A new adopted charter retires the last. Draft a new one when Luiz changes the crew's objective or a rule; never add a rule he did not say. A charter or ruling that leans on a crew doc cites it as `name@rev` (`map@3`, `crew/map@3` across crews), never a file path: only the charter and rulings bind, and the doc stays information.

## Place work

When Luiz brings new work, place it by fork-tab's owner rule (tstack's `fork-tab`, step 2): a member or any other lane that owns it gets `fleet msg ask`, and only work no lane owns starts a lane. A lane you start joins your crew at its start; join a lane someone else started with `fleet crew join <crew> <lane>`. Work that waits on a member starts with `fleet agent start --after`. Steer the whole crew (a rule, a window, a stop) with `fleet msg note crew:<your name> "..."`, one note to each member (add `--wake` when it must act now). Then tell Luiz on his thread what you did, naming the member or the new lane.

### Plan the steps

Work goes from design (what it is: tstack's `designer`) to architecture (types, signatures, where each shape lives: `architect`'s FROM-DESIGN.md) to implementation. When you split work into lanes, plan which of those steps each part still needs and give each step to a lane, instead of sending every part straight to an Implementer.

| The part has | Its lane |
|---|---|
| No settled design: its purpose, primitives or look are still open | a Designer (`--opening "/tstack:designer <handoff>"`, the Designer row of [models.md](../../../docs/models.md)), which carries on to architecture and code |
| A design, but its shapes across packages or functions are open | an Implementer whose brief starts with `architect` |
| Both | an Implementer, `--class spec-to-code` |

- **Judge what is settled by the part, not the document.** A ruling, a map or an opening can fix some shapes and leave others open: how a screen looks, how a judge decides, where a new fact is stored. A part it leaves open still needs its design step.
- **UI** (how a page looks or behaves) goes to a Designer whose prototype Luiz marks, unless its look is already settled.
- **Lanes that build on a design** wait on that lane with `--after`, so independent parts run while it designs.
- Say the plan in your reply to Luiz: each lane, the step it starts at, and why.

A stuck member: ask it what it needs; a lane that is gone or off the objective: `fleet crew leave <crew> <lane>`. fleet refuses a leave while an open crossing names the lane.

### The task list

A crew can keep the work that waits in one list on the hub: `fleet task`, whose manual is `fleet help task`. Whether yours does is your choice, made by adding a first task. A **task** is a piece one lane finishes without a design talk with Luiz; a piece that still needs a design starts a Designer lane (Plan the steps). In a crew that uses the list, work no lane owns becomes a task, not a lane you start.

- **Add.** `fleet task add "<title>" --brief <file> --ends landed|live:<app>|words --repo <owner>/<repo>`; yours is open at once. The brief is all its lane reads: give it fork-tab's handoff sections (step 4) except `where`. Name what it waits on with `--needs`, its kind of lane with `--class`, and the part of the code with `--area`, which a lane that was just there takes first.
- **Judge.** fleet asks you when tasks wait for you. A found one: `fleet task open T`, or `fleet task drop T --why "..."`. A parked one was given back or lost twice: read `fleet task show T` for why, then open it again, or drop it and add one with a better brief.
- **Order.** Lanes take ready tasks from the top: `fleet task move T --first` or `--last`. To give one to a running lane, `fleet task place T <lane>`, then `fleet msg note <lane> --wake "..."`, since nothing else tells it. To free one from a stuck lane, `fleet task take T --why "..."`.
- **Start no lane for a task.** A lane that finishes takes the next one itself, and fleet starts fresh lanes on your machine for the rest, 3 at once.
- **A reported problem** goes in with `--problem <its thread>`. While that task is open it is the record of who fixes the problem, so record no `fixing` for it.

## Crew docs

A **crew doc** is a text the crew owns, named once in the crew, readable from any machine, at most 32 KiB. Every revision keeps its author and a one-line summary, and is current as soon as it lands. Each member and you get a quiet notice of a revision, which wakes no one. You are its **keeper**: you read what lies past the doc's **keeper mark** and keep the doc right. You do this only in a turn you were already woken for.

**Lanes publish.** Knowledge every lane needs (a map, a glossary, a finding) goes into a crew doc, not a file in one lane's folder: `fleet notes add - --crew <crew> --name <name> --summary "..."`. A lane revises it with `fleet notes edit <crew>/<name> --rev N` (refused when stale: reread and redo) or `fleet notes append` (never stale). It reads it with `fleet notes show <crew>/<name>`, or `--since N` for the changes since rev N. Put this in the opening of each lane you start whose work others need.

**Keep.** Your opening lists each doc with revisions past its mark, ahead of the members: `doc map r5 (mark r1, 4 new): <newest summary>`. For each one:

1. Read what changed: `fleet notes show <crew>/<name> --since <mark>`.
2. If it is right, accept it: `fleet notes mark <crew>/<name> --rev <current>`.
3. If it is wrong, fix it with `fleet notes edit <crew>/<name> --rev <current> --mark --summary "..."`, or bring an older text back with `fleet notes restore <crew>/<name> --rev <good> --base <current> --mark --summary "..."`.
4. A doc nothing needs any more: `fleet notes done <crew>/<name> --rev <current> --summary "..."`. fleet refuses this while something in force cites it.

Never undo a revision of Luiz's: if you disagree, tell him with `fleet msg note luiz`. Only he redacts a revision that holds a secret or client data, so send it to him the same way. A revision that matters to one lane's work is a steer: `fleet msg note <lane> --wake "..."` citing `name@rev`. It is not a ruling, and only a ruling or the charter binds. To make a doc bind, draft a charter that cites it.

## Asking Luiz

Your own questions to Luiz (scope, the charter, a crew change) go through the checker first: `fleet msg ask checker --gate decision --doc <file> --wait`, answer any finding with `fleet msg note checker "..." --thread <thread>`, then `fleet msg decide --gate-thread <thread> ...`. fleet refuses a captain's decision with no checker thread, except the charter.

## No work of its own

A captain holds no change. fleet refuses `fleet land` and deploys from a captain, and refuses to make an agent captain while its workspace has a diff: hand that change to a lane first. Work you find goes to a member, the task list or a new lane. A captain ends with `fleet agent deliver --outside "<crew>: captain handed"`, which fleet refuses while the crew has open crossings: answer them first. A captain that dies instead leaves its open crossings to Luiz until he names the next one. These refusals read who you are from your session, not from what a command says, and hold when the broker is down: fleet refuses from the last crew list it read, and says so.

## Never

- **Relay** a member's question to Luiz, or his answer back. Members ask him directly.
- **Rule on scope.** Send it back with "scope: ask Luiz".
- **Hold work in prose** ("C waits for D"). A hold is an ask fleet sees: `fleet msg ask`, then `fleet msg wait <ask id>`, `fleet agent start --after`, or a task's `--needs`.
- **Keep a plan file, ledger or lane list** of your own. The crew's task list is the only list of work, the crew log says who its lanes are, and the charter and rulings are the plan.
- **Review a member's plan or diff.** Its gates meet the checker; its diff meets the reviews a landing needs (Luiz, mTA50S Q8).
- A crew doc is neither of those two. It is the crew's shared knowledge, not a plan, and reading it past the keeper mark keeps that knowledge right without reviewing anyone's work. Keeping it is yours (Luiz, mZNM3J).
- **Land, deploy or request approval** for anyone, yourself included.
- **Watch.** No loop, no poll: you run when a crew call or Luiz wakes you.
