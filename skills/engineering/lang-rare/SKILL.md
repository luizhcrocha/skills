---
name: lang-rare
description: "Index of the less used lang-* skills: lang-c, lang-cpp, lang-zig, lang-swift, lang-rust, lang-nu, lang-cs, lang-css, lang-html. Use before writing or reviewing C, C++, Zig, Swift, Rust, Nushell, C#, CSS or HTML."
---

# Rarer languages

The skills below are kept out of the always-present skill list; this index stands for them. Luiz still runs each one as `/tstack:<name>`, but the Skill tool refuses them to an agent, so pick the one the task needs, Read its SKILL.md and follow it as if the Skill tool had loaded it. Its folder is the base for its relative links, and a sibling it names by bare name is in this table.

An edit of a file in one of these languages gets the skill's rules from tstack's language gate, so the Read is for work before an edit: a review, a design, a plan.

| skill | what it does |
|---|---|
| [lang-c](../lang-c/SKILL.md) | C rules and taste (C23, GCC/Clang, sanitizers, clang-tidy, QMK keymaps). Use for any C code. |
| [lang-cpp](../lang-cpp/SKILL.md) | C++ rules and taste (C++23, Core Guidelines, RAII and ownership, std::expected, sanitizers, CMake). Use for any C++ code. |
| [lang-zig](../lang-zig/SKILL.md) | Zig rules and taste: 0.16 std.Io and build APIs, errdefer discipline, TigerBeetle-style assertions. Use for any Zig code. |
| [lang-swift](../lang-swift/SKILL.md) | Swift rules and taste: Swift 6.4, value types first, the 6.2 concurrency model, Swift Testing. Use for any Swift code. |
| [lang-rust](../lang-rust/SKILL.md) | Rust rules and taste: non-negotiables, error and module style, fmt/clippy/test gates, the testing ladder. Use for any Rust code. |
| [lang-nu](../lang-nu/SKILL.md) | Nushell rules and taste: bash habits that break, external failures, typed signatures, nu-check. Use for any Nushell code or a command for Luiz's shell. |
| [lang-cs](../lang-cs/SKILL.md) | C# and .NET rules and taste: nullable discipline, records, analyzers, Microsoft.Testing.Platform, Temporal .NET gotchas. Use for any C# code. |
| [lang-css](../lang-css/SKILL.md) | CSS rules and taste: modern-web-guidance before a new capability, Baseline targets, tokens and modern layout, Oxfmt and Stylelint gates, checks in a real browser. Use for any CSS, SCSS or Less. |
| [lang-html](../lang-html/SKILL.md) | HTML rules and taste: modern-web-guidance before a new UI pattern, native elements before ARIA and JS, accessible forms and media, Oxfmt and html-validate gates. Use for any HTML, and for markup in JSX, Vue or templates. |
