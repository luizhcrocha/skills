# modern-web-guidance

Google's guides to current web platform practice, read through its CLI: `lang-html`, `lang-css` and `lang-ts` send agents here. The CLI searches a local index, so it runs offline once npx has cached it.

## When

Before building or changing a capability in a product page: a UI pattern (dialog, popover, form, table, custom select), layout or motion (container queries, anchor positioning, view transitions, scroll-driven animation), accessibility, performance (LCP, INP, CLS, images), security (sanitizing HTML, passkeys), or client-side logic the platform covers (dates and time zones). Skip it for a rename, a token or copy change, an attribute fix, server, tooling and test code, and for pages outside a repo: reports, artifacts, handoff and scratch pages.

## How

1. Search one capability per call, in 2-5 words, naming the UI primitive and no framework or app: `npx -y modern-web-guidance@latest search "light dismiss dialog"`, not "close React settings modal". A task with two capabilities is two searches.
2. Read the descriptions it returns and retrieve the one or two that fit: `npx -y modern-web-guidance@latest retrieve "<id>[,<id>]"`. A broad discipline guide (`html`, `css`, `accessibility`, `performance`) runs to 6-13k tokens: retrieve one only for work across that whole discipline.
3. Nothing fits: rephrase once with the component noun (dialog, table, form); still nothing, go on without it.
4. Follow the guide over remembered patterns and over a new dependency, including its fallback for a feature that is not Baseline Widely available and its notes for frameworks and server rendering.

## When it fails

A failing npx (no network and no cache, a registry error) never stops the work: go on from the skill's own rules and say in the report that the guide was not read.
