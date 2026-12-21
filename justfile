# Tasks for the tstack plugin. Needs only python3 (3.11+), node, bun and jj/git,
# which the machine provides; there is no dev shell.

default:
    @just --list

# 3-way merge the code forks in upstreams.toml (--dry-run, --upstream NAME, --list-unmapped); a source upstream is read with upstream-review
sync-upstream *args:
    python3 scripts/sync_upstream.py {{args}}

# Print a source upstream's review packet (commits since `reviewed`, by skill of ours); --advance SHA moves `reviewed` once the ledger upstream/NAME.md has a row for each
upstream-review name *args:
    python3 scripts/sync_upstream.py --upstream {{name}} {{ if args =~ '--advance' { args } else { "--packet " + args } }}

# Every test in the repo, the suites in parallel, each one's output grouped under its PASS/FAIL line (--jobs 1 runs them one by one)
test *args:
    python3 scripts/gates all {{args}}

# Only the suites whose inputs changed in REVSET (default: the stack, master@origin..@), in parallel; scripts/gates SCOPE says which (--dry-run)
test-changed revset='master@origin..@' *args:
    python3 scripts/gates changed '{{revset}}' {{args}}

# The installs the suites share; scripts/gates runs each once before the suites, so none races another in one node_modules
_deps-lint:
    cd lint/ts && bun install --frozen-lockfile --silent

# The repo scripts and hooks against throwaway git repos, sharded across $TSTACK_TEST_JOBS processes (scripts/unittest_shards.py)
[env("GIT_CONFIG_GLOBAL", "/dev/null")]
[env("GIT_CONFIG_NOSYSTEM", "1")]
test-scripts:
    uv run --no-project --with "hypothesis>=6.170" --with "jsonschema>=4.26" python3 scripts/unittest_shards.py -s scripts/tests -v

# The TypeScript lint pack's RuleTester suites (anti-slop fork, tstack rules), on the pinned Oxlint
[env("GIT_CONFIG_GLOBAL", "/dev/null")]
[env("GIT_CONFIG_NOSYSTEM", "1")]
test-lint-ts: _deps-lint
    cd lint/ts && node run-tests.mjs

# The lang-* skills' sources tables as JSON (--skill NAME, --stale DAYS)
lang-sources *args:
    python3 scripts/lang-sources {{args}}

# The lint rule registry, lint/registry.toml (validate, list, show, stale, record, set-status, add)
lint-registry *args:
    python3 scripts/lint-registry {{args}}

# The page types' state machines and parsers under bun, and that each shell.html is built from its sources
test-types:
    scripts/build-types --check
    bun test $(find skills -path '*/page-kit/*.test.ts' -o -path '*/types/*/src/*.test.ts')

# Build each page type's shell.html from its src/ and designer's page-kit (TYPE..., --check)
build-types *args:
    python3 scripts/build-types {{args}}

# Vendor a lint pack into a repo, or update it by 3-way merge (--repo DIR add LANG|auto, update, status, wiring, remove)
lint-vendor *args:
    python3 scripts/lint-vendor {{args}}

# Validate the plugin and marketplace manifests
validate:
    claude plugin validate .claude-plugin/plugin.json
    claude plugin validate .claude-plugin/marketplace.json
    for m in mods/*/; do claude plugin validate "$m" || exit 1; done

# The vendored mods' own `claude plugin test` suites (mods/, synced from upstreams.toml)
test-mods:
    for m in mods/*/; do claude plugin test "$m" || exit 1; done

# Load master on GitHub into the installed plugins, then /reload-plugins in every idle Claude Code pane: `fleet plugin update`, else the tstack steps and scripts/reload-plugins
reinstall:
    #!/usr/bin/env bash
    set -euo pipefail
    if command -v fleet >/dev/null; then exec fleet plugin update; fi
    claude plugin marketplace update tstack
    claude plugin update tstack@tstack
    scripts/reload-plugins
