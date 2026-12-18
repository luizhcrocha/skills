---
name: lang-html
description: "HTML rules and taste: modern-web-guidance before a new UI pattern, native elements before ARIA and JS, accessible forms and media, Oxfmt and html-validate gates. Use for any HTML, and for markup in JSX, Vue or templates."
paths: ["**/*.html", "**/*.htm"]
disable-model-invocation: true
---

# lang-html

## Version target

The HTML Living Standard, with Baseline Widely available as the floor: a Newly available element or attribute ships only where it degrades to something usable. The project's browser target wins. Tools checked 2026-12-08 ([sources](references/sources.md)): Oxfmt 0.82.0, html-validate 11.27.0, axe-core 4.14.1.

These rules hold for markup wherever it lives: `.html`, JSX/TSX (with `tstack:lang-ts`), Vue and other templates.

**Pages outside a repo** (reports, artifacts, handoff and scratch pages) keep the Non-negotiables' markup rules and skip modern-web-guidance, html-validate, axe-core and the keyboard pass.

## Non-negotiables

- **modern-web-guidance first.** Before building a UI pattern or platform feature (dialog, popover, form and validation, autofill, table, custom select, image loading, passkeys, sanitizing HTML), search Google's modern-web-guidance and follow the guide that fits: when, how and the failure path in [modern-web-guidance.md](references/modern-web-guidance.md). Copy and attribute fixes skip it.
- **Native before ARIA, ARIA before script.** `<button>`, `<a href>`, `<dialog>`, `<details>`, `popover` (Newly available: keep a fallback until it is Widely), `<select>`, form validation attributes: a `div` with a click handler or a hand-built focus trap needs a reason the native element cannot meet. No ARIA that repeats or contradicts the element's own role.
- **Every control has a name**: an `<input>` its `<label>`, an icon button its accessible name, and `autocomplete` on personal-data fields.
- **Images carry `alt`** (empty for decoration) **and `width`/`height`**; below-the-fold images `loading="lazy"`.
- **Untrusted text never reaches `innerHTML`** or its framework twins (`dangerouslySetInnerHTML`, `v-html`) unsanitized.
- The document has `lang`, a viewport meta, one `<h1>` and headings in order; landmarks (`header`, `nav`, `main`, `footer`) over generic boxes.

## Taste

- Links go somewhere, buttons do something; a button in a form says its `type`.
- Tables are for tabular data, with `<th scope>` and a `<caption>`; lists are `<ul>`/`<ol>`.
- Fewer wrappers: a `div` that styles nothing and groups nothing is removed.
- Text in the markup, not baked into images or CSS `content`.

## Toolchain and gates

- Format with Oxfmt (`vp fmt` under Vite+, else `oxfmt`): HTML and Vue natively.
- Validate standalone HTML with html-validate (`npx html-validate <files>`) where the repo has it or the page is hand-written.
- Accessibility with axe-core: `@axe-core/playwright` where the repo has Playwright, else load the page in picasso and run it there. Zero violations on the changed page.
- On Luiz's machine checks and builds run on the compute pool (`fleet run --log -- <command>`).

## Checking it

Render the page with picasso's headless browser and use it by keyboard alone: every control reachable in order, visible focus, a dialog that returns focus when closed. `tstack:break-ui` for long, missing and non-Latin content; `web-perf` for LCP and image weight; `lang-css` for the styles beside the markup.

## Gotchas

- A `<button>` inside a `<form>` defaults to `type="submit"`.
- `<dialog>` opened with `show()` is not modal: `showModal()` gives the backdrop, the inert page and Escape.
- `placeholder` is no label; it disappears on input and fails contrast.
- An `<a>` without `href` is not focusable.
