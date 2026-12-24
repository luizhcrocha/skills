---
type: prototype
kind: written
until: step
scope: lane
act: mark
content: html
summary: "Luiz tries something and marks it: a screen, an interaction, a look."
---

# Prototype

For something Luiz tries and marks. A choice Luiz makes between answers is a [`page`](../page/TYPE.md).

The page is yours whole: there is no shell. `tstack:prototype` says how to build it, and the subject says how it looks. It is one HTML file that loads nothing from outside: fonts, images and scripts are inside it, or it does not show them. What a published page can't do is in the [`page`](../page/TYPE.md) type, under Publish.

1. Check it at 1440 and 390, light and dark, with `tstack:prototype`'s round check.
2. `fleet page publish NAME FILE.html --type prototype`. The link stays across rounds.
3. The ask says what to try, in the order to try it, and what his marks will change.

Without `fleet page`, or with no lane, serve the file with `peek`. An app with a server of its own is not this type: `tstack:deliver`, Tailnet URL.
