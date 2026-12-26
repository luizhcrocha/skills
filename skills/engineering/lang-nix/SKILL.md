---
name: lang-nix
description: "Luiz's Nix rules and the traps in his dotfiles: latest releases, no switch by an agent, clan pins, VM checks. Use for any Nix code, flake or devenv."
paths: ["**/*.nix", "**/flake.lock", "**/devenv.yaml"]
---

# lang-nix

## Rules

- **Latest release** (Luiz's rule): a CLI added or touched in a flake, module or devenv is upstream's latest. When the pinned nixpkgs is older, take it from an unstable input or the release binary (`pkgs/uv.nix` is the pattern). Say which version went in, and comment when the pick can go.
- **No agent applies a config to a real machine**: no `nixos-rebuild switch`, `darwin-rebuild switch`, `clan machines update`, or `entropic-switch` without `--dry-run` or `--build-only`. Hand Luiz the command.
- **Moving the dotfiles `master` bookmark deploys to every machine**, with every commit under it. Never push it yourself: ask with `fleet approval request --bookmark master --at SHA --why TEXT -- CHECK`, and fleet checks and pushes it on Luiz's yes or the landings rule's. `arch` is a frozen archive: never set or push it.
- `flake.lock` moves one input at a time, `nix flake update <input>`, and the change says so.
- Before a change is done: `just check` in the dotfiles, elsewhere `nix fmt` and `nix flake check --no-build`. A dotfiles change to `flake.nix`, `modules/**` or `machines/**` also boots in the VM (the repo's `nixvm` skill).
- Secrets: clan vars in the dotfiles, `secretspec` with 1Password in devenv.
- **Lint pack**: tstack's `lint/nix`, vendored with `lint-vendor add nix`.

## Traps

- Every `.nix` under the dotfiles' `modules/` is imported by itself; a path with `/_` is skipped.
- An app that rewrites its config gets an out-of-store link (the `link` helper in `modules/desktop/dotfiles.nix`), never `home.file`.
- nixpkgs follows `clan-core`: a lock update alone moves neither it, 1Password nor nushell. Newer ones come through the unstable overlay.
- A private input (hum, clipse) arrives only after its push and `nix flake update <input>`; a changed `go.sum` needs a new `vendorHash`.
- systemd user units get a minimal PATH: use absolute paths. `$SHELL` is nushell: wrap as `/bin/sh -c '...'`.
- 1Password's SSH key needs Luiz's click, so private fetches stall headless. The Mac switches with `entropic-darwin-switch`.
- Each session that loads devenv's MCP server starts its own, about 4 GB.
