---
type: crew-board
kind: live
until: crew
scope: crew
act: watch
content: json
summary: Luiz watches a crew (its lanes, what waits on him, and every page they made).
---

# Crew board

fleet publishes one for each crew and feeds it; no captain or lane keeps it by hand. The content is only the crew's name and its first line. Everything else on it is `data.json`, which the page reads every 15 seconds while it is on screen.

- `src/board.ts` parses the data. Fields are only ever added: the page ignores one it does not know, and says "not told" for one that is missing. A change to what a field means is a new field.
- The chart draws the open lanes and those that ended in the last day; the rest are a folded list under it.
- The tasks stand in fleet's order, each with the state fleet recorded and the lane that has it. The page works no state out. Those closed in the last day are a folded list under them.
- The page says how old its word is. After five minutes without news from fleet it says so and keeps the last data on screen.
