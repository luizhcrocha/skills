---
type: page
kind: written
until: decision
scope: lane
act: pick
content: html
summary: Luiz decides something, on a page made for that one decision.
---

# Page

One page, made for one decision. No template, no house picture, no house layout: two pages for two decisions should not look like siblings.

## Find what makes it hard

Before any drawing, finish this sentence in one line: "Luiz can't choose yet because Luiz can't see ____." It names something real: how long something takes, which items fall on which side, what the customer would read, how a cost grows. If you can't finish it, ask in the inbox with no page.

## Make that visible

Build the one thing that lets Luiz see it, and give it most of the first screen. Pick the form from the thing itself:

- It is felt (a wait, a motion, an order of events): let Luiz play it.
- It is words (a message, a rule, an answer): show the real words of each choice, side by side.
- It is a set (which items, how many): show every item, and let Luiz move them.
- It is an amount or a time: draw it to scale, and let Luiz change what it depends on.
- It is a path (who gets what, in which order): draw the real parts and what moves.

Several may be needed, or one not listed here. Use the real case and its real numbers, and say where something is invented or not measured. No metaphor: nothing on the page stands for something else.

## What it holds, in any form

- The question, in words Luiz would use, readable with no chat and no other page. A term Luiz has not used is explained where it first appears.
- What each choice changes, shown on the thing itself, not only told.
- Your pick, why, and what it costs.
- What Luiz changes on the page is a possible answer, not only your options.
- Nothing else, unless without it the choice would be wrong. Background goes last and folded.

Several questions at once: each is shown on the thing it changes, and none is dropped. What is settled, and the calls you made yourself, are short lists after them.

## How Luiz answers

In the inbox, not on the page: the ask carries the page's link and the same options, in the same words and order. The page has no send button and no box to type in, and says that the answer goes in the inbox.

Where Luiz can change something, the page shows the answer that makes in one plain line, for Luiz to type or copy into the inbox. Each question has a line of its own, since the inbox takes one answer a question. It starts at your pick, or says "nothing chosen yet" when you have none. When it equals an option, it is that option's words. The words must make sense alone, a month later: "Wait 3 seconds before the message", never "Option B".

Once answered, publish the page again with the answer in it and no control that looks live.

## Look

The look comes from the subject. If the subject has a real surface (a chat, a terminal, a list), use it. Calm and precise, with one colour for what matters. No sea or map unless the subject is one. No capital-letter eyebrows, 01/02/03 numbering, accent bars on cards, emoji or filler text.

It works at 390px and at 720px with no sideways scroll, in light and dark (`color-scheme: light dark`, `light-dark()`), by keyboard and by touch, and with reduced motion. Text is at least 13px, in drawings too: a wide drawing gets a narrow version rather than shrinking.

## Publish

One HTML file that loads nothing from outside; system fonts are fine. It begins `<!doctype html>`, `<html>`, `<head>`, `<meta charset="utf-8">`, in that order, and has a `<title>`. Then `fleet page publish NAME FILE.html --type page`; without `fleet page`, or with no lane, serve the file with `peek`.
