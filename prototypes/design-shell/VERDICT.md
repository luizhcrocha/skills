# Design page shell prototype (2026-12-05)

Question: what should the designer skill's design page look like, and should the skill control its content?

Four variants on the Knowledge door design (troti-cores v1): Brief (decision first, right outline), Review
(annotate in place), Workbench (one seam at a time) and Story (the design built up in frames, a state machine you
drive, options you switch). Serve this folder and open index.html?v=1..4.

Verdict (Luiz, picasso marks, 2026-12-05): Brief's first screen and right outline, plus Story's three pieces as one
kit the agent uses only when an idea needs it; the first screen comes from fields with word caps that a check
enforces ("that's good enough, approved"). Folded into skills/engineering/designer: page-shell.html,
scripts/check-page.mjs and the SKILL.md page paragraph. kit/knowledge-door.html is the real page built from the
new shell by kit/build.mjs.

Later mark on the real page: "i don't like info hidden behind buttons on this pages." So nothing hides behind a
button: frames read down the page, every option shows with the pick tinted, and the machine lists every state's
meaning; its buttons only light the chart.
