---
name: upstream-review
description: Review a source upstream's commits since `reviewed` (upstreams.toml) with Luiz: propose a verdict per commit, apply his picks to our skills by hand, write the ledger rows in upstream/<name>.md and advance `reviewed`, in one jj change. Use when Luiz runs /upstream-review <name>.
argument-hint: <upstream name>
disable-model-invocation: true
---

# upstream-review

Our skills are ours. A source upstream is something we read, and its ledger `upstream/<name>.md` records what we did with each of its commits. The design is `scripts/sync_upstream.py`'s docstring.

1. `just upstream-review <name>` prints the packet: per skill of ours, the commits that touch its sources with upstream's diff, then commits that touch a unit never decided, then a count of skipped ones. It writes nothing.
2. Read each commit against our current skill and the ledger's Standing rules and Names. Propose one verdict per commit, with where (our file and section) or why:
   - `taken`: upstream's change, applied as is after the Names renames.
   - `adapted`: the idea applied in our words, or in part.
   - `already`: ours already says it.
   - `discarded`: not for us. A commit a standing rule settles is proposed with the rule cited.
   - `new skill`: an undecided unit we adopt.
   An undecided unit also needs its decision in upstreams.toml: a map entry (`mode = "ours"`), or an ignore pattern with a comment giving its reason. A decision that will keep applying is proposed as a new standing rule.
3. Ask Luiz once: `fleet msg decide --type go-ahead` (one plan, which a yes starts), a numbered list in the body, one line per commit with its sha, upstream's change and the recommended verdict. Luiz answers like "all recommended, except 3 and 7".
4. Apply his picks by hand to our skills. Write the review section in `upstream/<name>.md`:

   ```markdown
   ## Review <today> · <reviewed short sha>..<end short sha> · change <jj change id>

   | commit | upstream change | ours | verdict | where or why |
   |---|---|---|---|---|
   | 4536c43 | handoff: date the document | handoff | adapted | dated header; path stays work/<slug> |
   ```

   `ours` names skill folders or agents of ours, comma-separated, or `—`.
5. `just upstream-review <name> --advance <end sha>` refreshes the mirror `upstream/<name>/` and moves `reviewed`. It refuses, listing them, while a commit up to that sha lacks a row. A big backlog may advance part way: end the review at an earlier sha.
6. One jj change holds it all: mirror bump, our edits, ledger rows, upstreams.toml. `just test-changed` passes (test_upstream_ledger checks the ledger), and it lands only with Luiz's yes.
