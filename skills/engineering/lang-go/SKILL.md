---
name: lang-go
description: "Luiz's Go tool picks and the traps in hum and clipse: use-modern-go, golangci-lint, rapid, no mocks. Use for any Go code."
paths: ["**/*.go", "**/go.mod"]
---

# lang-go

A project's `go` and `toolchain` lines and its own linter win over these picks.

## Picks

- **Idioms** come from JetBrains' `use-modern-go` skill: load it before editing a Go file. Not listed? `find ~/.claude/plugins -path '*use-modern-go/scripts/run-tool.sh'`.
- **Lint**: golangci-lint v2 where the repo has `.golangci.yml` or a `lint` recipe that calls it; otherwise `go vet` and staticcheck. gofumpt only where the repo already uses it.
- **Tests**: the standard library and go-cmp, with hand-written fakes. No gomock, mockery or testify. Property tests use `pgregory.net/rapid`; `testing/quick` is frozen and does not shrink.
- **Latest release**: Go from `https://go.dev/dl/?mode=json`, tools from their GitHub releases. Take golangci-lint from nixpkgs-unstable or its release binary, not `go tool`.
- **Lint pack**: tstack's `lint/go`, vendored with `lint-vendor add go`.

## Traps

- A Nix build pins its own Go (`buildGo127Module` in hum's flake): raising the `go` line can break `nix build` while `go build` passes.
- hum is a private flake input of the dotfiles. A change reaches the machine only after a push, `nix flake update hum` there, and a switch. A changed `go.mod` or `go.sum` also needs a new `vendorHash` in `pkgs/hum.nix`.
- Installing hum does not replace the running daemon: `systemctl --user restart hum`, then look for a new log line.
- hum's local engine needs cgo and CUDA (`just build`), and the default dev shell sets `CGO_ENABLED=0`. `just build-cloud` and `go test ./...` need neither.
- hum writes its config by rename, which replaces a symlinked config with a regular file.
- clipse is a fork: keep upstream's module path, `tests/<pkg>/` layout, Makefile and lint config. Its CI runs `go test -tags ci`.
- hum and clipse are on bubbletea v1, whose API differs from v2: read `go.mod` before writing TUI code.
