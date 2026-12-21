# The page Luiz reads

The design page, the architecture page and any explainer you make for Luiz exist so he can decide or understand. He reads it cold, among many agents' asks, in a 720px pane or on a phone. Judge it by one test: could he decide, or explain the thing back, from this page alone, with no chat? A decision fails when it lacks the context to see why it matters, the information to choose, or a picture of what changes.

## What goes on it

- **First screen: the idea and the asks.** One short sentence (under 25 words), one picture of the mechanism filling a third to half of the screen, then each question for him as a card. Everything else sits lower.
- **Each decision is its own small interface.** Its context in two lines (what it is about, why now). Then the options drawn side by side, showing what each changes: the edge it adds, the state it removes, the failure it lets through. Then the case that tells them apart, your pick and its cost. Related decisions sit together. Prose that only restates the options fails.
- **Options explained one by one share one shape.** Each gets a section with its name, one sentence on what it does and what it misses, its figure with a caption, and its own figures (cost, time) in a row under the figure. The reader then compares sections by position, not by reading.
- **The case moves through the picture.** Walk the real case as a sequence over the same parts as the main diagram, each hop labelled, with a short note keyed to each step. A numbered list of paragraphs is not a walk-through.
- **Words he uses.** Right after the asks, list each primitive with its one-sentence job. A term coined in the talk (seat, claim, reach) is there too, in plain words.
- **Headings say their point** ("A write lands once, even after a retry"), never a topic ("Claims").
- **Each fact once.** History, sources and settled rules go last, folded.

## Drawing

Draw the mechanism, not its name: a box called "cache" says less than the path a request takes through it. Boxes in a row with no arrows are a list, not a diagram. Label every arrow with what moves (`asks reach`, `holds for a yes`, `writes once`). To compare options, draw the difference: the same picture twice, with what changes highlighted. Hand-written inline `<svg>`, `viewBox` sized to the content, `max-width:100%`, strokes and text in `currentColor`, one accent hue for the thing under decision, labels of one to three words at 11 to 13px. Keep the `viewBox` no wider than about 720 so labels stay readable on a phone. A wider flow gets a vertical version for narrow screens, or scrolls inside its own bordered box (`overflow-x:auto`, the `<svg>` at a fixed `min-width`), so its labels never shrink. Each figure is a `<figure>` whose `<figcaption>` states its claim.

- **Draw the quantity at scale.** When options differ in how much of something they touch (documents read, rows scanned, calls made), draw the whole as a grid of small squares, one per unit, and fill the squares each option touches. Every option gets the same grid, so Luiz learns the mark once and sees the difference in size by eye. A loop, a fan into workers, a gate and a hop into another system are drawn as those shapes.
- **One colour code for the whole page.** Grey for what is never touched, the accent for what is used, one hue for a check or gate, one for crossing a boundary. Key it once near the top, under a heading like "Reading the drawings", and use the same colours in figures, bars and tables. A colour with two meanings makes him relearn each figure.
- **A script draws repeated marks.** A grid of a thousand squares, or the same chain drawn for each option, comes from a short script that writes the SVG: one `<path>` for all the squares, `<use>` for a repeated grid, a seeded random for positions that are only illustrative, so a rebuild draws the same picture. Keep the script beside the page. The next edit reruns it.

## Numbers

Luiz acts on these numbers, so each one traces to a source.

- Write the content first as Markdown, with a text sketch of each figure, and build the page from it. Every number on the page is copied exactly from that Markdown.
- A figure the source lacks reads "no figure stated", never an estimate. A caption says "illustrative" when the drawing's counts or positions were not measured.
- Bars in one column share one scale. A relative figure ("about a quarter of the full run") is drawn hatched, with a line saying what it is drawn against.
- A comparison puts every option on the same measures in one strip or table, then lists where they all stop: the limits every option shares.

## Look

One HTML file, no Markdown. White ground, ink `#0b0b10`, one accent for what needs him (a decision, a risk), pale fields only to group. Space Grotesk 600 for titles (32 to 52px, line-height 1.05) and Inter for text (16 to 17px, lines under 70 characters, nothing under 13px), from Google Fonts with fallbacks. A page that holds client data loads nothing from outside, fonts included: it uses the system font stack (`ui-sans-serif, system-ui, sans-serif`), since any outside request sends that server the private host name. It must read at 400px and at 720px with no sideways scroll, in light and in dark (`color-scheme: light dark`, `light-dark()` colours, an explicit body background). Content up to 1240px. Wide tables and diagrams each sit in an `overflow-x:auto` wrapper. Numbers in tables and figure rows use `font-variant-numeric: tabular-nums`. Leave out: eyebrows in capitals, 01/02/03 numbering, accent bars on cards, a coloured word in the headline, emoji, filler.

## Review brief

When Luiz is asked for a yes to land a change he did not follow, the ask carries a brief made by these rules. It introduces the change from first principles to a reader with no context: what it does for him in one sentence, one picture of what changes (before and after over the same parts), the risk and what proves it safe, then the one question. It is a snapshot: peek, attached to the ask, dropped after the land. Not every land gets one, only a yes on work he did not watch.

## Picks on the page

An Artifact page with two or more open decisions gives each decision card a pick: its options as radio buttons with your recommendation preselected, and an "other" field. They save to the page's `db` (read `describe_capabilities` for `db` first), one row per decision keyed by its id; a republish that changes a card's options clears that card's pick. The inbox ask still holds the decision and wakes you: Luiz picks on the page and answers the ask in one word. Then read the rows with `db_query`, repeat each pick in the thread and in `notes.md`, and work from those. A peek page has no `db`: its decisions are answered in the inbox.

When the claude-artifacts `guide` tool is in your tool list, read its `design` and `diagrams` topics before you write the page; this page wins where they differ. Before you send it with `tstack:deliver`, take one screenshot (`picasso`), check it against the test at the top, and fix once.
