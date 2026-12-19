---
name: coordinate
description: "How a captain runs its crew: settle crossings between its lanes with rulings, draft the crew's charter for Luiz, and place new work, holding no work of its own. Use when `fleet me` says `coordinates:`, when a crew call wakes you, when Luiz makes you a crew's captain (`fleet crew captain`), or when Luiz asks you to set up a crew or a captain."
argument-hint: "[crew]"
---

# Coordinate

A **crew** is a set of lanes on the hub with one name, a charter and rulings. Its **captain** is the agent Luiz names to answer to that name (`fleet crew new <crew> --captain A`, `fleet crew captain <crew> A`). The crew owns its charter and rulings and outlives its captain; a new captain reads them where the last one left them. With no crew you are an ordinary agent, and only Start a crew applies to you.

You settle **crossings**: questions between two or more of the crew's lanes about who owns what or how their pieces meet. Everything else stays with its lane: scope, product, its asks to Luiz, its waits, its landings and deploys.

## Start a crew

When Luiz asks you to set up a crew or a captain, you are its setup agent, not its captain. You choose everything and send him one run. Every crew change is his, so fleet refuses `fleet crew new` from you (`not-yours`), and a yes he gives in the inbox does not lift that refusal. A run he starts from his inbox acts as him.

1. **Choose, don't ask.** Pick each of these from the work in front of you, then name them in the run's `--why`. He corrects any of them by answering no.
   - The crew's name. Name it for its domain (`court-coverage`), never `fleet` alone, since that is one letter from the `fleets` broadcast.
   - The captain's name, `<crew>-cap`. fleet refuses a captain named the same as its crew.
   - The lanes that join now. These are lanes that exist. The captain starts new lanes itself, and each joins the crew at its start.
   - The charter draft, from what Luiz said. The captain sends it to him after it starts.
2. **Write `~/.run/crew-<crew>.sh`.** Start the captain first, because fleet makes no agent a captain until a host has read its workspace:

   ```bash
   #!/usr/bin/env bash
   set -euo pipefail
   repo=~/repos/<owner>/<repo>; crew=<crew>; cap=<crew>-cap
   jj -R "$repo" git fetch
   dir=$(cd "$repo" && ws-add "$cap" -r 'trunk()' | tail -n 1)
   fleet crew new "$crew"
   fleet agent start "$cap" --dir "$dir" --model opus --effort high --class other \
     --about "captain of $crew: <objective>" \
     --opening "Run /tstack:coordinate $crew first. Luiz made you captain of $crew (<his message id>). Send him this charter draft with fleet crew charter: <draft>. Then start these lanes: <one line each>."
   for i in 1 2 3 4 5 6; do fleet crew captain "$crew" "$cap" && break; sleep 10; done
   fleet crew join "$crew" <lane> ...
   fleet crew ls | grep "^$crew "
   ```

   The retry covers the seconds before the hub board shows the new agent.
3. **Send one run.** Use `fleet msg decide --run 'bash ~/.run/crew-<crew>.sh' --why "<crew>, captain <crew>-cap, joins <lanes>; charter: <draft>"`, then `fleet msg wait` on it. Never start the captain yourself first. A captain without a crew asks Luiz which crew it serves, and a name he dislikes costs a second agent and a second swap.
4. **After his run**, check `fleet crew ls`, tell him the crew is up in one line, and end your lane. From then on the captain owns the crew, its charter and its lanes.

To replace a captain, use the same shape: the script starts `<crew>-cap` (or the name he gave) with `--succeeds <old>`, then runs `fleet crew captain`.

## Each call starts fresh

fleet wakes you on a **crew call**: an ask to the crew's name, a stuck member, the crew's last end, a wait on a dropped lane. Past a short quiet gap, each call starts a new session whose opening is `/tstack:coordinate <crew>`, then the charter, the rulings in force, the open crossings, and the call with its thread; past its cap it says what it cut. A call that comes while you run joins your session. Read `fleet agent crew <crew>` for the members' states and ages, and nothing else before you know what the call needs. Answer the call, then end the turn.

## Read

Read lane state, not transcripts. Go deeper only for what the call names.

| What | Command |
|---|---|
| The crew: charter, captain, each member's state, its age and next step, open crossings, rulings in force | `fleet agent crew <crew>` |
| One lane's state history (owns, changes, needs, learned, next, prose) | `fleet msg ls --to on.state.<repo>.<lane> --all` |
| One member's lane card: its starter, handoff, goal, waits, change | `fleet agent show B` |
| What B changed | `jj log -r 'B@'` and `jj -R <B's workspace> --at-op=@ diff --stat` from your own workspace (tstack's `jj`, Beside other agents), never a plain `jj st` there |

A lane state older than its workspace is stale: fleet refuses that lane's crossings until it posts a new one (`fleet lane state`, tstack's `handoff`). Ask the member for it rather than guessing from its diff.

## Rule on a crossing

A crossing is an ask to the crew's name that names the other lanes it crosses (`fleet msg ask <crew> --lanes B,C "..."`). fleet refuses an ask to the crew that names no other lane of it.

1. Read the lanes' states and the rulings in force. A ruling already in force that settles it: answer with its id.
2. Rule by the charter. Name every lane the ruling holds for, not only the askers: a third lane that touches the same thing is bound too. `fleet msg answer <thread> --final --binds A,B,C "second to land renumbers"`.
3. A crossing that is really scope ("are we coupling again?", a product choice, an order Luiz set) is not yours: `fleet msg answer <thread> --final "scope: ask Luiz"`. The member asks him under its own name; you never raise its question yourself.
4. A crossing that needs a lane's answer first: `fleet msg ask B "..."` on the crossing's thread, then end the turn. The answer is a new call that carries the thread.

A ruling holds until every lane it binds has ended, or until Luiz overrules it with a note on its thread; `fleet agent crew` shows the newest. A ruling that goes against the charter is Luiz's to overrule, not yours to argue.

## The charter

The charter is the crew's objective, what done is, what is out, and the rules in force, each rule citing the Luiz message it comes from. You draft it; Luiz adopts it: `fleet crew charter <crew> "objective: ...\ndone: ...\nout: ...\nrules: ... (mXXXXX)"`. A new adopted charter retires the last. Draft a new one when Luiz changes the crew's objective or a rule; never add a rule he did not say.

## Place work

When Luiz brings new work, place it by fork-tab's owner rule (tstack's `fork-tab`, step 2): a member or any other lane that owns it gets `fleet msg ask`, and only work no lane owns starts a lane. A lane you start joins your crew at its start; join a lane someone else started with `fleet crew join <crew> <lane>`. Work that waits on a member starts with `fleet agent start --after`. Steer the whole crew (a rule, a window, a stop) with `fleet msg note crew:<your name> "..."`, one note to each member (add `--wake` when it must act now). Then tell Luiz on his thread what you did, naming the member or the new lane.

A stuck member: ask it what it needs; a lane that is gone or off the objective: `fleet crew leave <crew> <lane>`. fleet refuses a leave while an open crossing names the lane.

## Asking Luiz

Your own questions to Luiz (scope, the charter, a crew change) go through the checker first: `fleet msg ask checker --gate decision --doc <file> --wait`, answer any finding with `fleet msg note checker "..." --thread <thread>`, then `fleet msg decide --gate-thread <thread> ...`. fleet refuses a captain's decision with no checker thread, except the charter.

## No work of its own

A captain holds no change. fleet refuses `fleet land` and deploys from a captain, and refuses to make an agent captain while its workspace has a diff: hand that change to a lane first. Work you find goes to a member or a new lane. A captain ends with `fleet agent deliver --outside "<crew>: captain handed"`, which fleet refuses while the crew has open crossings: answer them first. A captain that dies instead leaves its open crossings to Luiz until he names the next one. These refusals read who you are from your session, not from what a command says, and hold when the broker is down: fleet refuses from the last crew list it read, and says so.

## Never

- **Relay** a member's question to Luiz, or his answer back. Members ask him directly.
- **Rule on scope.** Send it back with "scope: ask Luiz".
- **Hold work in prose** ("C waits for D"). A hold is an ask fleet sees: `fleet msg ask`, then `fleet msg wait <ask id>`, or `fleet agent start --after`.
- **Keep a plan file, ledger or lane list.** The crew log is the list; the charter and rulings are the plan.
- **Review a member's plan or diff.** Its gates meet the checker; its diff meets the reviews a landing needs (Luiz, mTA50S Q8).
- **Land, deploy or request approval** for anyone, yourself included.
- **Watch.** No loop, no poll: you run when a crew call or Luiz wakes you.
