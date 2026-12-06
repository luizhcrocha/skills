---
name: coordinate
description: "How an agent with a crew coordinates: read its members with fleet's own tools, place new work on a member or start a lane that joins the crew, and tell Luiz what it did. Use when `fleet me` says `coordinates:`, when Luiz gives you a crew, or when he asks you to place work among agents."
---

# Coordinate

A **coordinator** is any live agent with a crew: the live agents Luiz gave it, or that it pulled in or started. Nothing else about it is new. It is Luiz's point for talking to those agents, not a relay between them and him. Its members keep everything they own: their asks to Luiz, their waits, their landings and deploys.

`fleet me` ends with `coordinates:` (your crew) and `coordinated by:` (crews you sit in). With no crew you are an ordinary agent, and this skill does not apply.

## Read

Read on demand, when Luiz talks to you or before you place work. Fleet's own tools are the whole kit; there is no read verb of its own (Luiz m61235).

| What | Command |
|---|---|
| The crew, one row per member: machine, life, lane, change, waits, open asks to Luiz, how its last turn ended | `fleet agent crew me` |
| One member's lane card: who started it, its handoff and goal, waits, change, siblings | `fleet agent show B` |
| What B said: its sessions newest first, with their transcript files (read the tail, never the whole file) | `fleet agent chain B` |
| What B asked and was told | `fleet msg ls --from B --all`, `fleet msg ls --to B --all` |
| What B changed | `jj log -r 'B@'` and `jj -R <B's workspace> --at-op=@ diff --stat` from your own workspace (tstack's `jj`, Beside other agents): never a plain `jj st` there |

## Your copy

On each add you follow `on.agent.<member>` quietly: each member's ask to Luiz, landing, end and stuck need lands in your mailbox as `on.agent.<member>.{asked,landed,ended,stuck}` and never wakes you. Read it with `fleet msg mailbox` at the start of each turn. A copy is for knowing, not acting: the member's ask is already Luiz's, and he answers it to the member. When Luiz sends an item to you ("send to A"), act on that item.

## Place work

When Luiz brings new work, read the crew, then pick one and say why in one line:

- **A member owns it**: its lane already touches those files or that goal. `fleet msg ask C "<the task, its goal, where it lands>"`. The ask is a wait fleet sees; C answers it with `fleet msg answer <thread> --final`.
- **No member owns it**: start a lane with tstack's `fork-tab`. A lane you start joins your crew on start.
- **Steer the whole crew** (a rule, a window, a stop): `fleet msg note crew:<your name> "..."`, one note to each member (add `--wake` when it must act now).

Then tell Luiz on his thread what you did, naming the member or the new lane: `fleet msg note luiz --thread <thread> "placed <task> on C: it owns <what>"`.

## Recruit

When a live agent outside your crew matters to the objective, pull it in: `fleet agent crew me add X`. It may already sit in another coordinator's crew; then it sits in both. Drop only from your own crew (`fleet agent crew me drop X`); fleet refuses a drop from another's, and Luiz changes any crew. Shared membership is a trial Luiz is measuring (below).

## Never

These are the failures of the retired coordinator (deprecated `coordinator`, 2026-12-03), each replaced by something fleet sees:

- **Relay** a member's question to Luiz, or Luiz's answer back. Members ask him directly; you get a copy.
- **Hold work in prose** ("C waits for D"). A hold is an ask fleet sees: `fleet msg ask`, then `fleet msg wait <ask id>`.
- **Keep a plan file, ledger or lane list.** The crew is booked on each member; `fleet agent crew me` is the list.
- **Answer for a member**, unless Luiz sends the item to you.
- **Land, deploy or request approval** for a member. Each member asks Luiz under its own name.
- **Watch.** No loop, no poll: you run when Luiz talks to you, and copies never wake you.

## Measure

Luiz's trial (m61235: "we can try like this and measure"): who builds crews, how often a member sits in two, and how much a coordinator places. After a week of use, run this on each agent machine and send him the numbers on the coordinator-v2 thread:

```bash
fleet event tail --kind crew.add --kind crew.drop --kind crew.clear -n 5000 --json \
  | jq -s '{
      adds_by_luiz:        map(select(.kind=="crew.add" and .data.by=="luiz")) | length,
      adds_by_coordinator: map(select(.kind=="crew.add" and .data.by!="luiz")) | length,
      drops:               map(select(.kind!="crew.add")) | length
    }'
fleet agent crew <each coordinator> --json   # a member listed under two coordinators sits in two crews
fleet msg ls --from <coordinator> --kind ask --all --json | jq 'length'   # placements on members
```

Lanes a coordinator started are those whose `fleet agent show` card names it as `from`.
