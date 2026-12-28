---
name: seeya
description: "Suspend this session to come back to later: check for undone work, stop its processes and subagents, end its lane, clean up, then fleet suspend me. Use for /seeya, or when Luiz or a handoff says to suspend once done."
---

# See ya

Luiz wants this session put away and kept for later. That is his go for every step below except one: undone work found in step 1 waits for his answer.

1. **Look for undone work**: an ask of his not done, a promise not kept, a jj change not landed or not described, a background task or subagent still working, a reply owed to another agent. None → step 2. Any → stop here and ask with a ```text fleet:ask fence: the list, then `- 1. finish it first`, `- 2. leave it (record where it sits) and go on`.
2. **Stop what runs.** Let a background task or subagent that ends within a minute finish, and stop the rest with TaskStop. Close each Rex tab you opened, and free each gate token or lease you hold.
3. **End the lane.** Work worth picking up again gets a `tstack:handoff` file first. Write one line: what landed (change ids), what did not and where it sits (workspace, change id), what is still open. Answer each open thread of yours with it (`fleet msg answer <thread> --final`): `fleet suspend me` refuses while one is open. Then:
   - still a crew's captain (`fleet crew ls` names you) → deliver nothing: the lane stays open, and the next crew call wakes it;
   - done → `fleet agent deliver` (`--outside "<what>"` for work that did not land), which tells its starter and whoever waits;
   - undone → name the wait that brings it back (`fleet msg wait`), or tell its starter to drop it (`fleet msg note <starter> --wake`, since an open ask blocks the suspend), and send the line to each agent you know waits on you.
4. **Clean up.** Remove your landed workspaces (`ws-rm <name>`; anyone else's only on Luiz's yes), abandon the empty changes you made, delete your scratch files. Unlanded work stays where step 3 said it is.
5. **Suspend.** Write the final reply: what stopped, and what was left and where. Then `fleet suspend me --why "<step 3's line>"`, which the session reads when it comes back. Without `fleet` on PATH, say the session is ready to close.
