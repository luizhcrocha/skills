---
type: page
kind: written
until: decision
scope: lane
act: pick
content: html
summary: What Luiz decides, says yes to or reads, on a page made for that one thing.
---

# Page

One page, made for one decision, and yours to create. No template, no house picture, no house layout: two pages for two decisions should not look like siblings. Luiz comes to decide knowing only what the page brings, so put the work into the presentation: find what gets the idea, the problem and the solution across best for this decision, be it a drawing, a mock of the real thing or something to press.

## Find what makes it hard

Before any drawing, finish this sentence in one line: "Luiz can't choose yet because Luiz can't see ____." It names something real: how long something takes, which items fall on which side, what the customer would read, how a cost grows. If you can't finish it for an act, a fact or a check, ask with no page. For an idea, a design, a plan, versions to pick or a rule that lasts, the question isn't ready: work on it until you can, or give a reason [PAGE.md](../../PAGE.md) takes.

## Make that visible

Build the one thing that lets Luiz see it, and give it most of the first screen. One decision gets one thing to press. A new version starts again from that sentence, also when Luiz asked for more, and never adds a second thing to press under the first. When the answers differ in what happens or in how something looks, a page only to read is not enough: Luiz presses or changes something real and sees what each answer does with it. When nothing can be tried, the question says why.

From the design on, first name where Luiz will meet the thing, or its result. If that is a screen, draw that screen and let Luiz press through it, as [SKILL.md](../../SKILL.md) says under Prototype; a list whose labels change, such as "asks you" and "goes out", is not that screen. To show many states at once, cut each out of that same screen, with a press that goes to its moment. The forms below then go inside it, or stand alone when there is no screen. Pick them from the thing itself:

- It is felt (a wait, a motion, an order of events): let Luiz play it.
- It is words (a message, a rule, an answer): show the real words of each choice, side by side.
- It is a set (which items, how many): show every item, and let Luiz move them.
- It is an amount or a time: draw it to scale, and let Luiz change what it depends on.
- It is a path (who gets what, in which order): draw the real parts and what moves.

Several may be needed, or one not listed here. Use the real case and its real numbers, and say where something is invented or not measured. No metaphor: nothing on the page stands for something else.

## What it holds, in any form

- The question, in words Luiz would use, readable with no chat and no other page. A term Luiz has not used is explained where it first appears.
- What each choice changes, shown on the thing itself, not only told. When the answers differ in what happens, follow one real case: the problem in it, how it goes today, and what each choice does to it.
- What is good and what is bad about every choice, its cost included. Then your pick, and why.
- What Luiz changes on the page is a possible answer, not only your options.
- Nothing else, unless without it the choice would be wrong. A case that comes out the same whatever Luiz answers leaves the choice. Background goes last and folded: the causes you found, how it is built and what you took for granted are background.

A question you can answer yourself is not Luiz's: decide it and list it as your call. Several that are Luiz's: each is shown on the thing it changes, and none is dropped. What is settled, and the calls you made yourself, are short lists after them, folded; a call the answer could turn on stays open to read.

## How Luiz answers

In a strip that fleet puts under the page. It shows the exact words that will be recorded, starts at your pick, takes Luiz's own words, has "This isn't clear", and is the only thing that sends. Your page only proposes words to it. Build no send button and no free-text box of your own, and don't repeat the strip's words on the page.

fleet puts `window.fleet` in the page:

- `fleet.propose(header, words)` puts words in the strip for the question with that `--header`: an option's label, without its "(Recommended)", when it equals one, else other plain text, at most 600 characters. Call it when Luiz changes something, not at load, where the strip already has your pick. While Luiz's own words stand in the strip, or all the words are open there to read, a proposal waits: never say on the page that a press there changed the answer.
- `fleet.on(fn)` calls `fn({ questions })` at load and each time Luiz changes something in the strip. Each question has `q` (its header), `question`, `options`, `pick`, `now` (the strip's words) and `status`. Show `now` on the page when it is something the page can show; Luiz's own words may not be. `status` is `open`; `back` (Luiz says it isn't clear, and can take that back until it is sent); `answered`; or `inbox` (it is answered there). On the last two, no control for that question looks live. Your own proposals don't come back, so draw those yourself.

Write `window.fleet?.`: the file opened by itself has none.

The words must make sense alone, a month later: "Wait 3 seconds before the message", never "Option B". The question must too, with no page beside it: [PAGE.md](../../PAGE.md) says how to ask.

Once answered, publish the page again with the answer in it and no control that looks live.

## Look

The look comes from the subject. If the subject has a real surface (a chat, a terminal, a list), use it. Calm and precise, with one colour for what matters. No sea or map unless the subject is one. No capital-letter eyebrows, 01/02/03 numbering, accent bars on cards, emoji or filler text.

It works at 390px and at 720px with no sideways scroll, in light and dark (`color-scheme: light dark`, `light-dark()`), by keyboard and by touch, and with reduced motion. Text is at least 13px, in drawings too: a wide drawing gets a narrow version rather than shrinking.

## Publish

One HTML file that loads nothing from outside; system fonts are fine. It begins `<!doctype html>`, `<html>`, `<head>`, `<meta charset="utf-8">`, in that order, and has a `<title>` and `<meta name="viewport" content="width=device-width, initial-scale=1">`. These do nothing in a published page, with no error Luiz would see: `onclick=` and every other inline handler (use `addEventListener`), a script that a script writes, `window.open` (use a link with `target="_blank"`), and `fetch`. `localStorage` throws there, which stops your script.

Try it as [PAGE.md](../../PAGE.md) says, then `fleet page publish NAME FILE.html --type page`, then ask on it. Without `fleet page`, or with no lane, serve the file with `peek`: it has no strip then, so the page says that the answer goes where you asked.
