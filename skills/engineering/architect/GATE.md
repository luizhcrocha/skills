# Crews: crossings and the checker

For a design or architecture lane in a crew: `fleet me` says `captain: <captain>`. Outside a crew, none of this applies.

**Crossings.** A question between your lane and another of the crew (who owns a file, a migration number, how two pieces meet) is the captain's to rule on. Post your lane's state when the workspace moved since the last one (tstack's `handoff`), then `fleet msg ask <crew> --lanes B[,C] "..."`, naming every lane it crosses and the ruling you propose. The final answer binds the lanes it names. "scope: ask Luiz" means you ask him yourself.

**The checker** reads the page against the crew's charter before the ask to Luiz:

1. `fleet msg ask checker --gate design --doc <the page's content file> --wait` (`--gate architecture` for the architecture).
2. A finding: fix the page, or say why it stands. Either way answer on its thread: `fleet msg note checker "..." --thread <thread>`. The new version is not checked again.
3. `fleet msg decide --gate-thread <thread> --type go-ahead ...` (the yes starts the next step; `choice` when Luiz picks between real alternatives): Luiz sees the finding and your reply under your question.
