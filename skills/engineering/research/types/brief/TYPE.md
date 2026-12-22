---
type: brief
kind: written
until: decision
scope: lane
act: read
content: json
summary: Luiz reads what a piece of research found, how well it is supported, and what it did not settle.
---

# Research brief

Only for research Luiz decides from or asked to read. Everything else stays in your notes. The brief carries no picks: what Luiz must choose goes on the [`page`](../../../designer/types/page/TYPE.md) of the lane that asks, and that page links here.

## Make it

1. Write the content as JSON. `shell.html` beside this file holds the schema (`#schema`) and an example that passes it (`#content`).
2. `fleet page publish NAME FILE --type brief`. Publish again under the same name when a finding changes.
3. Attach the link to the message or the ask it serves.

No `fleet page` on this machine, or you have no lane: put your JSON in a copy of the shell in place of the text of `#content`, with every `<` written `\u003c`, and serve the copy with `peek`.

## The content

- `title` is the answer, not the subject. `question` is what was asked, in his words when you have them, else the research's own question. `answer` is what to believe now and what follows from it.
- **`claims`** hold the answer up: two to six, each true or false on its own. The page draws each as a line with one mark for every source that stands for it, so a longer line is better supported. Sources against it lie apart at the far end. A claim that rests on one source looks short, which is the point: never split a source in two to lengthen it.
- `verdict`: `holds`, `partly` (say what is missing in `but`), or `open` (the sources don't settle it).
- A source is `first` when it owns the fact (the code, the spec, the maker's docs, your own measurement) and `second` when it reports it. A paper you know only from its abstract, a search result or another paper is `second`; when most of yours are, say so in `missing`. It `stands` `for` or `against`. `says` quotes it or states what you measured, exactly. List what stands against a claim you believe.
- `missing` is what you looked for and did not find, and what you did not look at.
- `reading` takes the tables and drawings behind the claims. A drawing is a scene in `scenes`, written as [the review type](../../../../productivity/deliver/types/review/TYPE.md) says, and a `figure` that names it.
