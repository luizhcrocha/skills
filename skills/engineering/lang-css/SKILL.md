---
name: lang-css
description: "CSS rules and taste: modern-web-guidance before a new capability, Baseline targets, tokens and modern layout, Oxfmt and Stylelint gates, checks in a real browser. Use for any CSS, SCSS or Less."
paths: ["**/*.css", "**/*.scss", "**/*.less", "**/*.pcss", "**/*.postcss"]
disable-model-invocation: true
---

# lang-css

## Version target

Baseline Widely available is the default floor; a Newly available feature ships only behind `@supports` or with a fallback that still works. The project's own `browserslist` (or Vite's `build.target`) wins over this. Tools checked 2026-12-08 ([sources](references/sources.md)): Oxfmt 0.82.0 (Vite+ 1.9.0 bundles its own), Stylelint 18.2.0 with stylelint-config-standard 41.1.0, Lightning CSS 1.33.0.

## Non-negotiables

- **modern-web-guidance first.** Before building or changing a capability (layout, dialogs and popovers, anchor positioning, container queries, view transitions, scroll-driven animation, dark mode, scrollbars, CWV), search Google's modern-web-guidance and follow the guide that fits: when, how and the failure path in [modern-web-guidance.md](../lang-html/references/modern-web-guidance.md). A rename, a token value or a copy fix skips it.
- **Use the project's system.** Its tokens, utility framework (Tailwind), CSS Modules or component styles, read before writing. No new CSS framework, preprocessor or component library without Luiz's ask; `tstack:pick-ui-library` when one is on the table.
- **Tokens, not literals.** Colors, spacing, radii, type sizes and durations come from custom properties or the framework's theme; a raw value that repeats becomes a token.
- **Motion respects `prefers-reduced-motion`**, and text meets WCAG AA contrast in every color scheme the page ships.
- **No hand-written vendor prefixes** for a property that has a standard form: the build lowers and prefixes from the browser target (Lightning CSS where the project sets Vite's `css.transformer` to it, else its PostCSS Autoprefixer). Prefixed-only properties stay hand-written: `-webkit-tap-highlight-color`, `-webkit-text-size-adjust`, `-webkit-line-clamp`.
- **`!important` only to beat third-party CSS or in a `prefers-reduced-motion` reset**, with a comment naming what it overrides.

## Taste

- Layout is grid and flex with `gap`; a component sizes to its container (container queries), the page to the viewport (media queries). No floats or absolute positioning for layout.
- Logical properties (`margin-inline`, `inset-block-start`) over physical ones; `rem` for type, no fixed heights on boxes that hold text.
- Low specificity: classes and `:where()`, cascade layers (`@layer`) to order resets, base, components and utilities; native nesting over a preprocessor in new code.
- Color in `oklch()`; `color-mix()` for states (relative colors are Newly available: behind `@supports`) instead of a second hand-picked hex; `light-dark()` with `color-scheme` for themes.
- Animate `transform` and `opacity`; anything else goes through `tstack:animation-performance`.

## Toolchain and gates

- Format with Oxfmt (`vp fmt` under Vite+, else `oxfmt`): it formats CSS, SCSS and Less natively.
- Lint with Stylelint and `stylelint-config-standard` where the repo has it; a repo without it gets it only with Luiz's ask. Lint runs at zero warnings, no new disables.
- On Luiz's machine checks and builds run on the compute pool (`fleet run --log -- <command>`); the fleet hook rewrites a local one to that.

## Checking it

A style change is proved in a browser, not by reading the diff: render it with picasso's headless browser at a phone width and a desktop width, in each color scheme the page ships, and look at the screenshot. Then, as the change warrants:

| Risk | Check |
|---|---|
| Content longer, shorter or missing | `tstack:break-ui` |
| Layout shift, slow paint | `web-perf` (CLS, LCP) |
| Motion | `tstack:review-animations` |
| Phones | `tstack:mobile-native` |
| Looks templated or off | `tstack:design-engineering`, `frontend-design` |

## Gotchas

- `100vh` is wrong on phones; use `dvh`/`svh` (`tstack:mobile-native` has the rest).
- A computed font size under 16px on an input makes iOS zoom on focus.
- Tailwind classes built from string pieces are not seen by its scanner and ship no CSS.
- `@import` inside CSS that the bundler does not process is a serial network request.
