# The page Luiz reads

Luiz reads it cold, among many agents' asks, in a 720px pane or on a phone, and in Fleet's app. In the app's talk, the question, the page's name and three lines of each answer are all that shows until Luiz opens the page, so they say what it is about. On the iPhone the page opens with no network, sound or 3D, and a link in it does nothing: what Luiz needs stands on the page. Judge it by one test: could Luiz decide, or explain the thing back, from this page alone, with no chat?

## Which page

- **Luiz decides something**: type `page`, made for that decision by the rules in its [TYPE.md](types/page/TYPE.md). A design and an architecture are this too. `fleet help msg decide` says which questions always bring one and which reasons stand in for it. When the answers differ in what happens or in how something looks, the page lets Luiz try that, not only read it. For the others, when there is nothing Luiz needs to see before choosing, ask with no page. A decision that the app's ready parts can show (versions to swipe, before and after, steps, one amount to pull, bars over time, a table, a chart, a plain drawing) is asked with a card: `--wish` says what it shows, and `--facts` hands over the case, how it goes today, what each answer does, and the good and bad of each. What those parts can't show takes a page. A `--wish` card never counts for an idea, a design, a plan, a rule or versions. Where Luiz turned it on (`fleet made ls` says), a card you had made and read first (`fleet made draft`, then `--card ID/N`) counts for them as a page does. No card counts for a check of something that exists: `fleet help msg decide`.
- **Luiz says yes to landing or releasing work they did not follow**: type `page` too. Not every land gets one. In any form, it shows what could go wrong for Luiz and the proof for each risk (what was run and what it showed, never "tests pass"; another agent's run counts once you have read its log), what was not checked, and how to undo it, with what is lost on the way.
- **Luiz reads what research found**: type `page` too. In any form, it shows how well each finding is supported (measured, read at its source, or only reported, and what stands against it) and what is still open.
- **Luiz tries a screen or an interaction and marks it**: type `prototype`.
- **You explain something, with no choice in it**: type `page` too, made for the one thing that is hard to see.

`fleet page types` lists your lane's pages, then the types, each with the `TYPE.md` to read before you write. Start from an empty file, never from an earlier page of ours: its form was made for another question, by older rules, even when Luiz said yes to it (a page of 26 December filled with new rows came back on the 28th, m-cwj4ogs5). A page your lane already has on the subject is published again under its name, so its link stays. If `fleet page publish` says the page's type no longer exists, publish the new version as a `page` under a new name and send its link on the ask's thread: the old link keeps showing the last version.

Keep the file in the work folder. A page with client data is published with `--client-data`.

## What it is for comes first

The page and the question open on what Luiz wants the thing for, in their words where you have them, and on what a yes gives Luiz and what stays as it is without one. A risk comes after, weighed against that (mJYQEJ). A page that explains what you found, or how the thing is built, doesn't help Luiz decide: three came back for that in one evening (28 December: m-tmtkjhj0, m-94tiq9bs, m-phrk4pcw). That part goes last, folded.

## Words and numbers

- A heading says its point ("A write lands once, even after a retry"), never a topic ("Claims"). Each fact appears once.
- Copy every number exactly from the source that holds it. One the source lacks reads "no figure stated", never an estimate, and a drawing whose counts or positions were not measured says "illustrative".
- Options are compared on the same measures and the same scale, with the limits they all share.

## Look at it before you send it

1. `node <tstack>/skills/engineering/prototype/scripts/round-check.mjs --out <scratchpad>/page --page file://<FILE> --scheme light,dark --width 720,390 --full`, then Read each PNG. A `--check`, one JavaScript expression that ends true, can hold a click and runs before the shot, so one run a choice shows what each choice does. Check it against the test at the top, fix, and look once more. On a page that draws a screen, cover the text around it: the screen alone still shows what happens.
2. For a page Luiz answers on, `fleet page try FILE --json-file Q.json`. Q.json holds the questions alone, as `{"questions": [{"header", "question", "multiSelect": false, "options": [{"label", "description"}]}]}`; `--type` and `--body` stay flags of the ask. The file it writes has the page and fleet's real strip, blocks what fleet blocks, and sends nothing. Run round-check on it at 390 without `--full`: the strip rests as one thin line, and what matters must still show above it. Then serve it with `peek`, open that URL in a headless browser (`picasso browser launch`), change what Luiz can change, see the line take the words, and press it: the open strip holds each question with its whole answer.

Never press Send on a page of Luiz's, in any browser: fleet can't tell you from Luiz there.

## Luiz answers on the page

Publish first, then ask on it: `fleet msg decide --page NAME`, with one question for each decision that is Luiz's, and the page's options in the page's words and order. fleet puts a strip under the page that shows the answer and sends it. The inbox shows the same question with the page's link, and the first answer, there or on the page, closes both.

- **The question alone is enough.** Its own text and options, read with no page, are enough to answer from: wherever the page doesn't show, Luiz has only them. The page helps Luiz see; a fact the answer needs is never only on it.
- A `--question` needs a `--type`, what the answer decides: `go-ahead` when there is one plan and a yes starts it, `choice` between real alternatives, `land` when finished work goes out.
- `--page` takes a page you wrote (type `page` or `prototype`) and plain questions. A command to run, or an option with `--runs`, is asked in the inbox with the page's link in the body.
- **Only a yes to land or release** is not asked on the page: its link goes in the file you give `fleet land --ask`, or in the release's `--why`. If the change moves after that, publish the page again and say on the ask's thread what changed: the yes was to what the page showed.
- A page holds one open ask of yours: asking again on it takes `--replaces ID`.
- **"Not clear: ..." is no yes.** Luiz sent that question back. Nothing it holds goes ahead: fix the page and the question by the note, publish, and ask it again on the thread.

Once answered, write each answer in `notes.md`, then publish the page again with it settled. Don't tell Luiz a page is kept for good.
