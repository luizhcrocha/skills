# Prototype rounds

Luiz keeps a preview tab open on the live page and marks it with picasso. A **round** is built and verified away from the preview, then swapped in whole, so his tab only ever shows a finished round. Two targets:

- A mark gets a reply on the page within 5 minutes of its delivery.
- A simple mark is fixed and live within 15 minutes; it takes the fast lane, never the round's queue.

Picasso delivers marks 3 minutes after his last change, when he moves to another page, or when he presses its send button (Cmd/Ctrl+Shift+Enter). Tell him this once, at the first round.

## The round card

Every page shows a card, bottom left, that reads `<name>-round.json` beside the page on load and every 30 s: `{round, state, next, updated, post}`, `state` `"building"` or `"idle"`, `next` a sentence on what is coming, `post` false. It shows the round number and state in words, folds to a chip, and is a full-width strip on a phone. When idle it shows a start button that copies the next round's request. Edit the JSON directly; it needs no rebuild.

## The watch

Marks reach you only through a live picasso watch:

1. `picasso claim <page-id> --as <role>`.
2. Invoke the `picasso` skill: it starts a monitor that delivers each batch into the chat.
3. Without it, run `picasso watch --page-id <page-id> --timeout 600` in the background and rearm it on every exit, with `--after <cursor>` from its output. A timeout left unarmed is no watch.
4. `picasso claims` must show your session `present`, with `watches` above 0. Check it before every round.

## The mark fast lane

1. **Reply at once**, before reading code: `picasso mark-reply <id> "<what will change>"`. A mark that needs a decision, another agent or a round gets that reply instead.
2. **Fix it alone**, one change per mark or batch, in a workspace out of the preview, on top of the change the preview serves.
3. **Check** the pages it touches with round-check, with a `--check` for the mark.
4. **Ship**: `jj new <change>` in the preview's workspace.
5. **Close**: reply naming the change, then `picasso mark-done <id>`.

## Running a round

1. **Collect.** `picasso marks`, again after a sidecar restart. Each mark goes to the fast lane, this round, the agent that owns the area, a decision for Luiz (`fleet msg decide`, with your pick), or is dropped with the reason. Reply on each saying which.
2. **Start.** List the items in order and what is on hold. Raise `round`, set `state` to `"building"`.
3. **Build** in a second workspace (`ws-add`), with a fresh worker.
4. **Verify** with round-check, each page as its full URL, query included: `--scheme light,dark --width 1440,390`, one `--check` per mark answered. Screenshots with client data stay in the scratchpad.
5. **Swap.** Rebase the round onto the last fast-lane fix. In the preview's workspace: `jj workspace update-stale`, then `jj new <round change>`. Check the pages both touch once more, on the preview's address.
6. **Close the marks**: reply naming the round, then `mark-done`. Set `state` to `"idle"`.
7. **Report** what changed mark by mark, what is simulated, what was left out and why, and what waits on Luiz.

## Real and simulated

The page says once what is simulated, and each simulated item carries a quiet marker. A simulated item never names a real person. A write path that needs an access change is a decision for Luiz before it is built.

Fixtures and screenshots with client data are gitignored. Real data is served only behind the tailnet.
