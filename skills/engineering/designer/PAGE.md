# The page Luiz reads

The design page, the architecture page and any explainer you make for Luiz exist so he can decide or understand. He reads it cold, among many agents' asks, in a 720px pane or on a phone. Judge it by one test: could he decide, or explain the thing back, from this page alone, with no chat? A decision fails when it lacks the context to see why it matters, the information to choose, or a picture of what changes.

## Start from a type

`fleet page types` lists your lane's pages, then the page types, each with the `TYPE.md` to read; `--act` narrows it to what Luiz does there (`pick`, `read`, `approve`, `mark`, `watch`). A page your lane already has on the subject is published again under its name, never made anew. The type holds the layout, the order, the look and the light and dark colours: you write only its content, by its `TYPE.md` and the rules below, and `fleet page publish` checks it and prints the link. Keep the content file in the work folder. A page with client data is published with `--client-data`.

No type fits: write one HTML file by A page of your own, below, and publish it as `--type prototype`. No `fleet page` on this machine: the types are the `types/*/TYPE.md` files in tstack's skills, and each one you write says what to do without it.

## What goes on it

- **First: the idea and the asks.** One short sentence (under 25 words), one picture of the mechanism, then each question for him.
- **The picture is of the subject, never a story standing in for it.** Its places are the real parts, under the names he uses. Its marks look like the parts (`sheet`, `store`, `board`, `gate`, `clock`, or your own in `glyphs`): a ship or a buoy only where the subject has one. An invented example, or a metaphor he has to decode, costs him the page.
- **Each decision stands alone.** What it is about and why now, in two lines. Then its options, each drawn by what it changes: the edge it adds, the state it removes, the failure it lets through. Then your pick and its cost. Prose that only restates the options fails.
- **The case moves through the picture.** Walk the real case as a sequence over the same parts as the main picture, each hop labelled, with a short note keyed to each step. A numbered list of paragraphs is not a walk-through.
- **Words he uses.** Say each primitive's job in one sentence. A term coined in the talk (seat, claim, reach) is explained too, in plain words.
- **Headings say their point** ("A write lands once, even after a retry"), never a topic ("Claims").
- **Each fact once.** History, sources and settled rules go last.

## Drawing

Draw the mechanism, not its name: a box called "cache" says less than the path a request takes through it. Boxes in a row with no arrows are a list, not a diagram. Label every arrow with what moves (`asks reach`, `holds for a yes`, `writes once`). To compare options, draw the difference: the same picture twice, with what changes highlighted.

A type draws its own scene from your content. A figure you draw yourself is hand-written inline `<svg>`, `viewBox` sized to the content, `max-width:100%`, strokes and text in `currentColor`, one accent hue for the thing under decision, labels of one to three words at 11 to 13px. Keep the `viewBox` no wider than about 720 so labels stay readable on a phone. A wider flow gets a vertical version for narrow screens, or scrolls inside its own bordered box (`overflow-x:auto`, the `<svg>` at a fixed `min-width`), so its labels never shrink. Each figure is a `<figure>` whose `<figcaption>` states its claim.

- **Draw the quantity at scale.** When options differ in how much of something they touch (documents read, rows scanned, calls made), draw the whole as a grid of small squares, one per unit, and fill the squares each option touches. Every option gets the same grid, so Luiz learns the mark once and sees the difference in size by eye. A loop, a fan into workers, a gate and a hop into another system are drawn as those shapes.
- **One colour code for the whole page.** Grey for what is never touched, the accent for what is used, one hue for a check or gate, one for crossing a boundary. Key it once near the top, under a heading like "Reading the drawings", and use the same colours in figures, bars and tables. A colour with two meanings makes him relearn each figure.
- **A script draws repeated marks.** A grid of a thousand squares, or the same chain drawn for each option, comes from a short script that writes the SVG: one `<path>` for all the squares, `<use>` for a repeated grid, a seeded random for positions that are only illustrative, so a rebuild draws the same picture. Keep the script beside the page. The next edit reruns it.

## Numbers

Luiz acts on these numbers, so each one traces to a source.

- Copy every number exactly from the note or the source that holds it.
- A figure the source lacks reads "no figure stated", never an estimate. A caption says "illustrative" when the drawing's counts or positions were not measured.
- Bars in one column share one scale. A relative figure ("about a quarter of the full run") is drawn hatched, with a line saying what it is drawn against.
- A comparison puts every option on the same measures in one strip or table, then lists where they all stop: the limits every option shares.

## A page of your own

Only when no type fits, and for a prototype. The look comes from the subject; with no reason for another, use this one. One HTML file. White ground, ink `#0b0b10`, one accent for what needs him (a decision, a risk), pale fields only to group. Space Grotesk 600 for titles (32 to 52px, line-height 1.05) and Inter for text (16 to 17px, lines under 70 characters, nothing under 13px). The page loads nothing from outside, fonts included: put them inside the file, or use the system font stack (`ui-sans-serif, system-ui, sans-serif`). It must read at 400px and at 720px with no sideways scroll, in light and in dark (`color-scheme: light dark`, `light-dark()` colours, an explicit body background). Content up to 1240px. Wide tables and diagrams each sit in an `overflow-x:auto` wrapper. Numbers in tables and figure rows use `font-variant-numeric: tabular-nums`. Leave out: eyebrows in capitals, 01/02/03 numbering, accent bars on cards, a coloured word in the headline, emoji, filler.

## Review brief

When Luiz is asked for a yes to land a change he did not follow, the ask carries a page of type `review`. Not every land gets one, only a yes on work he did not watch.

## Answers come in the inbox

The page draws the choice and the ask holds it. `fleet msg decide` carries the link and one question for each decision that is his, with the page's options in the page's order. His answer there closes it: repeat each pick in `notes.md`, then publish the page again with those decisions settled.

Before you send the link, look at the whole page at the widths he reads it: `node <tstack>/skills/engineering/prototype/scripts/round-check.mjs --out <scratchpad>/page --page <link> --scheme light,dark --width 720,390 --full`, then Read each PNG. Check it against the test at the top, and fix once.
