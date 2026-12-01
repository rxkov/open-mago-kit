<h1 align="center">open-mago-kit</h1>
<p align="center">Open MAGO Kit — a local Mac GUI shell with phosphor theming, typed sidecar contracts and explicit authorization gates. CLI/TUI is secondary.</p>
<p align="center">Provenance, license and compatibility pins live in <code>NOTICE</code>, <code>LICENSE</code>, <code>CHANGELOG.md</code> and the local sidecar configuration.</p>

## Local checkout

This is a local-only fork checked out beside `mago-kit`. It has no git remote and uses the single `open-mago-kit` branch.

```bash
OPEN_MAGO_KIT_DIR=../open-mago-kit ../mago-kit/scripts/bootstrap-fork.sh
```

## Runtime

- Primary surface: desktop GUI.
- Secondary surface: CLI/TUI.
- Native authority: `mago-kit` sidecar.
- TUI authority: `packages/tui/src/feature-plugins/open-mago-kit`.
- GUI authority: `packages/gui-plugins/src/open-mago-kit`.
- Toolchain: `bun@1.4.4`.
- Supported host: macOS arm64.

## Product priority

The desktop GUI is the product. CLI/TUI and sidecar commands are secondary compatibility surfaces.

- An unqualified request to open, run, implement, fix or test means GUI behavior backed by sidecar evidence.
- Do not add TUI-first features or TUI-only flows by default.
- A task must explicitly name TUI as its target before changing `packages/tui`.
- Acceptance is GUI behavior backed by the sidecar, even when a matching CLI/TUI surface already exists.
- Launching the desktop app and using GUI readiness are valid smoke tests and success gates for GUI work.

## Shell entrypoints

From any directory in zsh:

```bash
omk                 # TUI in the current directory
omk /path/to/project # TUI in that directory
omk mago-kit list    # secondary CLI commands
omkg                 # secondary desktop GUI only, when explicitly requested
```

`omk` and `omkg` are defined in `~/.config/mago-kit/mago-kit.zsh`; the launcher lives at `~/.local/bin/open-mago-kit`.

## Boundaries

- Surface, command, keybinding and tool catalogs are generated from the sidecar's real interfaces.
- TUI and GUI render capability metadata only; every target-bearing action stays in the sidecar.
- Displayed values are schema-backed, redacted and hashed. No target data is invented.

## Development

```bash
bun run check
bun run typecheck:tsc
bun script/lint-changed.ts HEAD
```

Run package tests from their package directories; the repository root intentionally disables `bun run test`.
