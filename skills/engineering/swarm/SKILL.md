---
name: swarm
description: "Fan out N parallel workers over slices or race arms into one report. Use for \"swarm this\", coverage matrices, best-of runs, or check gauntlets."
disable-model-invocation: true
---

# Swarm

## Start

Open a todolist with one entry per phase before launching anything.

1. Frame
2. Fan out
3. Aggregate
4. Report

## Phase A: Frame

1. State the done predicate and the artifact or report the swarm must return.
2. Choose the shape. Partition into slices, race N workers on identical briefs, or mix both. For a race or mixed shape, declare `first pass`, `rank all`, or `best-of` before spawning. Different code-changing tasks fan out here too, partitioned so no two workers own one file. Competing designs go to `tstack:arena`. A swarm of dozens runs as a Workflow only when Luiz opted in.
3. Pick each worker's role from [docs/models.md](../../../docs/models.md). Workers are background Agent calls on this machine, each in the role its job needs: Readers for coverage, checks and measurement, Researchers for exploration, Implementers for arms that write code or judge. Fan-out never runs on Fable. For a model race, name each arm's model up front. Pick each subagent's reasoning level for the job, per the Subagents section of the **tstack:tuca-mode** skill.
4. Give each worker its own writable output when it writes. A worker that writes code gets its own jj workspace (`ws-add swarm-<n> -r <base>`); `tstack:jj` has the rules for working beside other workspaces. When workers verify or measure commits, each brief names the change and commit ids. A measurement brief also names the method (sample count, what one sample is, order). The worker records both in its result.

## Phase B: Fan out

Spawn all N workers in one message with the Agent tool, `subagent_type: general-purpose`, `run_in_background: true`, and the step 3 role's model and effort.

Every brief stands alone. Include the goal, scope, exact slice or race arm, how to verify, and what to report. Reports use `PASS`, `ISSUES`, or `BLOCKED` with evidence. A worker that can prove a defect reports `ISSUES` and lists every issue it can prove, not only the first.

If a worker drops out, proceed with N-1 and note it.

## Phase C: Aggregate

Read the terminal results. Drop a result that does not record the change and commit ids and method its brief names, and respawn that worker once. After a second miss, record a gap. A gap does not count as a pass. For coverage, every required slice needs a result. For a race, apply the selection rule declared up front. Use first pass, rank all, or best-of. Bring the winner in with `jj squash` or `jj rebase`, then forget each workspace, remove its directory, abandon the rest. Do not paste raw worker dumps.

## Phase D: Report

Return one consolidated in-chat report with a result table, issue one-liners, gaps or dropouts, and the race rule when used.
