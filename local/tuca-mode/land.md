# Land

Code work ends with `fleet land`; a PR only when Luiz asks. `fleet help land` is the manual.

`fleet land` runs only on Luiz's yes to the change as built, unless he said it may land. A yes covers the code he saw. Code added after it needs a new yes, even a fix for an ejection, so ask again with `fleet msg decide` and show the new diff.

Before it, catch up with master: `jj-fetch`, `jj rebase -b @ -d master@origin`, then the last test, then `fleet land -- <that test command>` (`fleet land -- just test` where the repo has it): the train runs the command after `--` on the assembled stack. Fetch with `jj-fetch`, never a bare `jj git fetch`: fleet land's fetches hold the repo's fetch lock. Nothing fetches on a timer.
