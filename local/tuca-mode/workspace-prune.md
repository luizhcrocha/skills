# Workspace prune

**Your own finished workspace goes unasked; anyone else's only on Luiz's yes.**

- **Yours:** after it lands or is abandoned, `ws-rm <name>`, run bare from outside it. `ws-rm` holds the safety checks; a refusal names its cause: fix it or leave the workspace. Never `jj workspace forget` plus `rm -rf`. A session running inside its workspace leaves it: fleet removes it when it ends the agent.
- **A sweep:** list `jj workspace list`. A candidate has no live agent (`fleet ls`), nothing changed in 2 hours, and every commit already on trunk (`git cherry <trunk> <ws>@` marks each `-`). Show one table (remove, keep and why), ask once with the exact set, then `ws-rm` each. Unlanded work of an abandoned lane is kept as a local bookmark `archive/<lane>`.
- **Work folders** (`~/.local/state/tstack/work/<slug>/`): the session that finishes the work ends it with `work-end` (`work-end --help`; `--dry-run` first). A sweep ends others' folders only on the same yes.

**Reply:** the table and the commands run.
