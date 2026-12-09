# Land

**You own what reaches the landing bookmark.** The default end of code work; a PR only when Luiz asks. A break that blocks others lands first: [Hotfix](hotfix.md).

1. From your own workspace, shape the stack: one intent per change, each described in the repo's style, `@` empty on top, no attribution trailer. Messy → `tstack:worktree-janitor`. Adds comments → `tstack:no-comments`.
2. Land it: `fleet land --gate -- <the repo's full gate>` (`just test` in tstack). The bookmark defaults to the repo's line. `fleet help land` explains every exit and its next step; a failure it does not settle → `fleet:pool-land`. It pushes: never push by hand after it. Without fleet: `land-check --help`.
3. After: `ws-rm <name>` for a workspace you made and do not run inside, `memo sync`, `tstack:unblock` for whoever waits on the landing, and a handoff's `next` line through `tstack:fork-tab`.

"Leave it for me to land" → step 1, then report the change ids.

**Reply:** the bookmark, the landed changes, the gate's result, anything left out.
