# The page Luiz decides on

The design page and the architecture page exist so Luiz can decide. He reads it cold, among many agents' asks, in a 720px pane or on a phone. Judge it by one test: could he decide from this page alone, with no chat? A decision fails when it lacks the context to see why it matters, the information to choose, or a picture of what changes.

## What goes on it

- **First screen: the idea and the asks.** One short sentence (under 25 words), one picture of the mechanism filling a third to half of the screen, then each question for him as a card. Everything else sits lower.
- **Each decision is its own small interface.** Its context in two lines (what it is about, why now). Then the options drawn side by side, showing what each changes: the edge it adds, the state it removes, the failure it lets through. Then the case that tells them apart, your pick and its cost. Related decisions sit together. Prose that only restates the options fails.
- **The case moves through the picture.** Walk the real case as a sequence over the same parts as the main diagram, each hop labelled, with a short note keyed to each step. A numbered list of paragraphs is not a walk-through.
- **Words he uses.** Right after the asks, list each primitive with its one-sentence job. A term coined in the talk (seat, claim, reach) is there too, in plain words.
- **Headings say their point** ("A write lands once, even after a retry"), never a topic ("Claims").
- **Each fact once.** History, sources and settled rules go last, folded.

## Drawing

Draw the mechanism, not its name: a box called "cache" says less than the path a request takes through it. Boxes in a row with no arrows are a list, not a diagram. Label every arrow with what moves (`asks reach`, `holds for a yes`, `writes once`). To compare options, draw the difference: the same picture twice, with what changes highlighted. Hand-written inline `<svg>`, `viewBox` sized to the content, `max-width:100%`, strokes and text in `currentColor`, one accent hue for the thing under decision, labels of one to three words at 11 to 13px. Keep the `viewBox` no wider than about 720 so labels stay readable on a phone; a wider flow gets a vertical version for narrow screens. Each figure is a `<figure>` whose `<figcaption>` states its claim.

## Look

One HTML file, no Markdown. White ground, ink `#0b0b10`, one accent for what needs him (a decision, a risk), pale fields only to group. Space Grotesk 600 for titles (32 to 52px, line-height 1.05) and Inter for text (16 to 17px, lines under 70 characters, nothing under 13px), from Google Fonts with fallbacks. It must read at 400px and at 720px with no sideways scroll, in light and in dark (`color-scheme: light dark`, `light-dark()` colours, an explicit body background). Content up to 1240px. Wide tables and diagrams each sit in an `overflow-x:auto` wrapper. Leave out: eyebrows in capitals, 01/02/03 numbering, accent bars on cards, a coloured word in the headline, emoji, filler.

When `artifact-design` and `artifact-diagramming` are in your skills list, load them too; this page wins where they differ. Before you send it with `tstack:deliver`, take one screenshot (`picasso`), check it against the test at the top, and fix once.
