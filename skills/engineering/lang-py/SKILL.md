---
name: lang-py
description: "Luiz's Python tool picks and the traps his repos hit: uv, ruff, basedpyright, small worker pools. Use for any Python code."
paths: ["**/*.py", "**/pyproject.toml", "**/uv.lock"]
---

# lang-py

A project's `requires-python`, pins and own gate win over these picks.

## Picks

- **uv owns every environment** (Luiz's rule): `uv init`, `uv add`, `uv sync`, `uv run`, `uvx`. Never `pip install` or `python -m venv`. In devenv: `languages.python.uv.enable` and `uv.sync.enable`, with `venv.enable` off. `uv.lock` is committed.
- **New projects**: ruff to format and lint (`select = ["ALL"]` with a short `ignore`), basedpyright for types, pytest and Hypothesis. ty may run beside basedpyright, never as the gate.
- **Latest release**: `uv add` resolves it. nixpkgs' uv lags: take astral's release, as `pkgs/uv.nix` in the dotfiles does. With `ALL`, a ruff upgrade turns on new rules, so it is its own change.
- **Lint pack**: tstack's `lint/py`, vendored with `lint-vendor add py`.
- **tstack's own scripts** import only the standard library and run on plain `python3`, 3.11 or later, since the plugin runs on any machine. Their tests may take libraries through `uv run --with`.

## Traps

- Processes that each load a model multiply RAM: 26 workers took 58 GB plus swap and froze a 62 GB machine (2026-09-25). Use 2 workers, 4 at most, and read free memory first. Never size a pool from `os.cpu_count()`.
- devenv merges the site-packages of every Python package in `packages` into the venv. Wrap a Python CLI as just its binary (the Modal CLI), or leave it out.
- crm-contract-tasks keeps black, isort, flake8 and mypy until Luiz asks to migrate. `boxsdk` stays below 4: the pin's comment cites an outage.
- custom-mcp-servers checks Python with `tasks/check-python` through `pnpm check`. It keeps two `requirements.txt` copies in step by hand, and its Modal image runs Python 3.12.
- tstack's tests import scripts that have no extension through `importlib.machinery.SourceFileLoader`.
