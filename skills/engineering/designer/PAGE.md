# The page Luiz reads

Luiz reads it cold, among many agents' asks, in a 720px pane or on a phone. Judge it by one test: could Luiz decide, or explain the thing back, from this page alone, with no chat?

## Which page

- **Luiz decides something**: type `page`, made for that decision by the rules in its [TYPE.md](types/page/TYPE.md). A design and an architecture are this too. When there is nothing Luiz needs to see before choosing, ask in the inbox with no page.
- **Luiz says yes to landing work they did not follow**: type `review`. Not every land gets one.
- **Luiz reads what research found**: type `brief`.
- **Luiz tries a screen or an interaction and marks it**: type `prototype`.
- **You explain something, with no choice in it**: type `page` too, made for the one thing that is hard to see.

`fleet page types` lists your lane's pages, then the types, each with the `TYPE.md` to read before you write. A page your lane already has on the subject is published again under its name, so its link stays. If `fleet page publish` says the page's type no longer exists, publish the new version as a `page` under a new name and send its link on the ask's thread: the old link keeps showing the last version.

Keep the file in the work folder. A page with client data is published with `--client-data`.

## Words and numbers

- A heading says its point ("A write lands once, even after a retry"), never a topic ("Claims"). Each fact appears once.
- Copy every number exactly from the source that holds it. One the source lacks reads "no figure stated", never an estimate, and a drawing whose counts or positions were not measured says "illustrative".
- Options are compared on the same measures and the same scale, with the limits they all share.

## Look at it before you send it

`node <tstack>/skills/engineering/prototype/scripts/round-check.mjs --out <scratchpad>/page --page <link> --scheme light,dark --width 720,390 --full`, then Read each PNG. A `--check` with a click in it runs before the shot, so one run a choice shows what each choice does. Check it against the test at the top, fix, and look once more.

## Answers come in the inbox

The page shows the choice and the ask holds it: `fleet msg decide` carries the link and one question for each decision that is Luiz's, with the page's options in the page's words and order. A `--question` needs a `--type`, what the answer decides: `go-ahead` when there is one plan and a yes starts it, `choice` between real alternatives, `land` when finished work goes out. The answer there closes it: write each one in `notes.md`, then publish the page again with it settled.
