# Crews: crossings and the checker

For a design or architecture lane that sits in a crew: `fleet me` says `coordinated by: <captain>`, and `fleet crew ls` names the crew. Outside a crew, none of this applies.

## Crossings

A question between your lane and another lane of the crew (who owns a file, a migration number, how two pieces meet) is a crossing, and the captain rules on it. Post your lane's state first when the workspace moved since the last one (tstack's `handoff`), then `fleet msg ask <crew> --lanes B[,C] "..."`, naming every lane it crosses and the ruling you propose. fleet refuses one that names no other lane of the crew (`not-crossing`) or whose lane state is older than your workspace (`stale`). The captain's final answer is a ruling binding the lanes it names; follow it. Its answer "scope: ask Luiz" means the question is Luiz's: ask him yourself.

## The checker

Before the design's or the architecture's ask to Luiz, the page meets the checker, which reads it against the crew's charter:

1. `fleet msg ask checker --gate design --doc <the page's Markdown source> --wait` (`--gate architecture` for the architecture). Its final answer is `finding: none`, a finding of up to three lines, or `unchecked: WHY`.
2. A finding: fix the page, or say why it stands. Either way answer on its thread: `fleet msg note checker "..." --thread <thread>`.
3. Ask Luiz with `fleet msg decide --gate-thread <thread> ...`: his inbox shows the finding and your reply under your question. fleet refuses it while the check runs (`checking`, up to five minutes, then it goes through marked unchecked) and while a finding has no reply (`no-reply`).

A new version of the page after a finding is not checked again.
