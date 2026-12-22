---
type: review
kind: written
until: land
scope: lane
act: approve
content: json
summary: Luiz says yes or no to landing or deploying a change he did not follow.
---

# Review brief

For one yes on work he did not watch. A change he followed, or one he already said may land, needs none.

## Make it

1. Write the content as JSON. `shell.html` beside this file holds the schema (`#schema`) and an example that passes it (`#content`).
2. `fleet page publish NAME FILE --type review`.
3. Put the link in the one ask that holds it: the file you give `fleet land --ask`, or a release's `--why`. The page repeats the question; he answers it in the inbox.
4. The change moved after you asked: publish again and say on the ask's thread what changed. His yes was to what the page showed.

No `fleet page` on this machine, or you have no lane: put your JSON in a copy of the shell in place of the text of `#content`, with every `<` written `\u003c`, and serve the copy with `peek`.

## The content

- `title` says what the change does for him. `does` explains it to someone who has never heard of the parts.
- **`scene`, `was` and `now`: one picture, twice.** The scene's own `routes` are what stays. `was` is what goes away and `now` what comes in, over the same places.
- **`risks`**: what could go wrong for him, what stops it, and how that was `checked`: `passed`, `failed`, or `unchecked`. `proof` is what you ran and saw, never "tests pass". What another agent ran counts once you have read its log: say who ran it. List what you did not check; a page with none unchecked is a claim he will hold you to.
- `undo` is how it goes back and what is lost on the way.
- Names and headings (`title`, `risk`, place names) are plain text; backticks make code only in the sentences. The lengths are in the schema.
- **A scene** is the real parts, where they sit and what moves between them. `places` are the parts and `routes` what moves. Names and route words find their own free spot, so set only positions, at least 0.2 apart. `glyphs` adds your own marks, about 24 units wide around 0,0, in `currentColor`. Leave `land` out: it draws a coast.
- A `figure` in `reading` names a scene and draws its own routes on it.
- `size` is the diff's files and lines, from `jj diff --stat`.
