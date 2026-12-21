---
type: decision
kind: written
until: decision
scope: lane
act: pick
content: json
summary: Luiz decides something, one question or several, each with its options drawn on one picture.
---

# Decision page

For a design, an architecture, or any set of calls that are Luiz's. One page a lane and subject: publish again under the same name, and the link stays.

## Make it

1. Write the content as JSON. `shell.html` beside this file holds the schema (`#schema`) and an example that passes it (`#content`): copy the example's shape, none of its words.
2. `fleet page publish NAME FILE --type decision`. A refusal names the field and what is wrong with it.
3. Attach the link to the ask (`fleet msg decide`): one question on the ask for each decision that is his, with the same options in the same order. He answers in the inbox. The page's own picks let him try a choice and copy an objection; they send nothing.
4. When he has answered, publish again with those decisions `settled` and his `pick`.

No `fleet page` on this machine, or you have no lane: put your JSON in a copy of the shell in place of the text of `#content`, with every `<` written `\u003c`, and serve the copy with `peek`.

## The content

- **`scenes`: the picture comes from the subject.** Draw what the decisions are about: the parts, where they sit, what moves between them. `land` is the ground the reader stands on, `places` the parts, `routes` what is there whatever he picks. One scene serves most pages; a second is for decisions about other parts. Names and route words find their own free spot, so set only positions: keep places at least 0.2 apart. `glyphs` adds your own marks, about 24 units wide around 0,0, in `currentColor`.
- **An option's `routes` are what it adds.** Two options that draw the same routes are one option, or need another picture.
- **`kind`** says whose the decision is: `yours` waits for him, `mine` stands unless he objects, `settled` he already answered. Put a call in `mine` when he would not want to be asked; never put an open question there.
- `why` is what it is about and why now. `does` is what the option changes, `cost` what it loses: every option has one, your recommendation too.
- `fact` is one number that tells the options apart, with its source; `grid` draws it at scale.
- `reading` is what he reads after deciding: the case walked through, the limits, the sources. Each heading says its point.
