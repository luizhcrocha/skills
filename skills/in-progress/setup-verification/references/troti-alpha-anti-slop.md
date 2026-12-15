# anti-slop on troti-alpha (2026-12-08..15): the typing and testing rules over a whole repo

Luiz chose to clean every file rather than keep a shrink-only list (m77103, m77157). The config block ended with 15 rules. Luiz's scope named these: anti-slop's `no-array-filter-map`, `no-chained-type-assertions`, `no-object-parameters` and `no-unknown-returns`; `tstack/no-spy-on`; landmines-testing's `no-test-doubles`, `no-fixed-sleep` and `no-unsignaled-poll`. The cleanup started on 12-14 at 22:00 with 2,354 hits in 855 files and ended on 12-15 at 0, over about 35 landings.

## Turning the rules on

- The config holds one list, `TO_CLEAN`, of the packages not clean yet; the rules are errors on `**` but for it. Each package leaves the list in the landing after its last hit, so it cannot slip back while the others are cleaned. The last landing deletes the list.
- Plant one hit of each rule in a real test file and see the check refuse it. A rule can look for its pattern only inside a test's body: a sleep planted in a loose helper passed, the same sleep inside `it` was refused. Keep the planted file as a canary test, and expect its list of hits to grow when a new rule also covers an old plant.
- A scan that prints 0 is proof only after it has found a planted hit in the same tree.
- Before a package's rules go on, scan the copies that other lanes hold of it. A lane with an old base shows old hits; only the files it changes count.

## What cleaning the tests found

- Three product bugs, none of them visible to the old tests: Hermes lost a question (61662919), an open map menu lost the entry being pressed, and the map said a place had no image versions when a read had been stopped (both 8417ca4c). Two of them first showed as tests that failed now and then. A flake is a bug report until its cause is known.
- A patched global hides which dependency the code has. The seams that replaced it: a `fetch` parameter with the platform's own as default; the browser runner answering the page's real requests; a Worker test tier's `outboundService` handing requests to the test, with a 599 for what it does not answer.
- A poll or a sleep becomes a signal: the request heard, the DOM changed, the promise the handler resolves.
- A return typed `unknown` at a port travels: giving the bot's agent a JSON answer type broke the type check of the two apps that used it. Such changes land together, in one stack.

## Proving a rewritten test

- Take the fix out and see the test fail, several times, with the break confirmed applied (`cmp` against the original). The map's test passed 5 of 5 with its fix removed: each ask over a stopped read either gave up or read afresh, in turn, so one change of filter could land on the good turn. Two changes, with all the page said recorded, failed 10 of 10.
- Read the counts and the failing text, never the exit code alone. A proof script that keeps only the failing test's name costs a second run: keep the assertion's text too.
- "Known red" is a claim: run the same tests with and without the change, in one run on one machine. Four tests failed twice in one run and passed twice on another machine, with and without the change. For one red in a long run, repeat that one file under load on both versions (60 runs each took a few minutes).
- Two runs on one machine share /tmp. Log into `mktemp -d`, or one run reads the other's failures.

## Working beside other lanes

- Split the hits by the files other lanes hold, and ask again at each landing: the held list went from 383 files to 269 in one night, which freed hits.
- A type fix can wait on a held test double even when its own file is free.
- Waiting for the last held files can cost more than the conflict. Measured against the lane that held them, 47 of the last 51 hits were more than 5 lines from any line it changed, and one was on such a line.
