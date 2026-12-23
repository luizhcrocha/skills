---
name: specular-reading
description: Have Specular read one protocol of a repo for faults (work lost, done twice or stuck when something fails midway), in a closed container, about US$ 20 and 25 minutes, then check its list on master. Use before a large change to queues, retries, runs, settlement or deploys, or when a protocol keeps losing work and nobody knows where. Each run needs Luiz's yes and sign-in.
---

# A Specular reading

Specular (github.com/specular-org/Specular, 1.7.1) has agents write TLA+ models of code and check them. We keep only its first phase, a guided reading that ends in a list of suspected faults (Luiz, 2026-12-22).

The one trial behind that, on a TypeScript ingestion pipeline: 23 minutes and US$ 21 found 3 of 4 faults we knew and 46 suspects. On master 28 were true, 15 true with less harm, 2 fixed since, 1 intended. The models took 6 h 25 min and US$ 51 more and added 5 faults.

It reads one protocol, not a diff. For a normal change, use a code review.

## Steps

`box/` is beside this file. Run `box.sh build` from the workspace of the repo to read.

1. **Check the repo's part**: `.specular-reading/` at its root ([below](#a-repos-part)). With none, `build` refuses.
2. **Write the guidance**, one page, in your lane's work folder. Sections, in this order:
   - Goal: the one thing to decide, such as "is every stored file read, or told to a person as failed?"
   - Scope: what is in, by path, and what is out.
   - Priority questions, about 7: "when X fails at any point, can Y be lost?", each with its expected behavior.
   - Must-cover interactions: the pairs of modules to follow, by file and function, and the failures to consider.
   - Assumptions: what the database, the queue, the platform and the vendors guarantee.

   Say what to check, never how to model it. A fault you name in it comes back as a finding: leave known ones out, and use them afterwards to see what the reading missed. Name no client.
3. **Build the box**, NAME being a short name for the protocol:
   ```
   bash <this skill>/box/box.sh build NAME COMMIT GUIDANCE
   ```
   It fails if the box reaches anything but Claude. Never run Specular outside it: it starts Claude Code with `--dangerously-skip-permissions`. Never run `specular setup` on `~/.claude`.
4. **Ask Luiz** with `fleet msg decide`: what is read, about US$ 20 (the cap is about 40) of his subscription, his sign-in. The command he runs is the one `build` printed, from its own copy of `box.sh`; put it in `~/.run/<name>.sh` as his CLAUDE.md asks. First ask the captains whether another long run is on the account.
5. **Follow it** with `box.sh status NAME` on a timer. Exit 0 is done, 124 is the 90-minute cap. If Claude declines the work, that is the answer: do not retry around it.
6. **Copy the results** with `box.sh out NAME DIR`: `defect-ledger.json` (the list), `analysis-report.md` (the reasons, sometimes a test), `modeling-brief.md`. Then `box.sh down NAME`, which removes his sign-in.
7. **Check every row on today's master**, about an hour. Try to refute it first: look for the guard, retry, sweep or comment that makes it harmless. One verdict a row:
   - TRUE: the trigger leads to the wrong behavior and nothing recovers it.
   - PARTLY: the mechanism is there, the harm is smaller; say what recovers it.
   - FIXED (name the commit), INTENDED (quote where), FALSE (say what stops it).

   Add whether the path is live in production, and how bad it is. A cheaper model may read rows first, but it got one wrong in the trial: re-read a row yourself before anyone fixes it. Run its test on the pool, not here.
8. **Hand it on**: the true rows go to the lane that owns the code, with `fleet msg ask`. A fix is that lane's, and Luiz's yes comes before it.

## A repo's part

`.specular-reading/` at the repo's root, or a folder given to `build` as PART when the repo has none:

- `paths`, required: what goes in the box, one path a line, with `*` and `**`; `!path` leaves out part of what an earlier line let in. Name the few folders the reading needs, never `**`, so a folder added later stays out. Leave out recorded client documents, agent config and secrets. `build` refuses a line that matches no file, so a renamed folder cannot slip in.
- `tools.sh`, optional: run as root, installs the toolchain into `/usr/local/bin`.
- `install.sh`, optional: run at the root of the copy as the box's user, fetches the dependencies, since the reading has no network.

The list works by path: client text inside a file it lets in goes in the box, and to Claude. Search the staged copy (`~/.cache/specular-reading-NAME/repo`) for names and document numbers before you ask Luiz, and tell him what is left. Never tell him the box holds no client text.

## Limits

- An empty list proves nothing: in the trial it missed one known fault in four.
- `specular analyze` is the same phase but refuses `--guidance`, so `box/read.sh` uses `specular run` with the other phases skipped. That form has passed only a dry run: the trial's reading was the first phase of a full run.
- `--confirm-first=only` would also replay each suspect in the code before stopping. Nobody here has run it.
