<h1 align="center">open-mago-kit</h1>
<p align="center">Open MAGO Kit — a local Mac TUI shell with phosphor theming, typed sidecar contracts and explicit authorization gates. The desktop GUI is secondary.</p>
<p align="center">Provenance, license and compatibility pins live in <code>NOTICE</code>, <code>LICENSE</code>, <code>CHANGELOG.md</code> and the local sidecar configuration.</p>

## Local checkout

This is a local-only fork checked out beside `mago-kit`. It has no git remote and uses the single `open-mago-kit` branch.

```bash
OPEN_MAGO_KIT_DIR=../open-mago-kit ../mago-kit/scripts/bootstrap-fork.sh
```

## Runtime

- Primary surface: CLI/TUI.
- Secondary surface: desktop GUI.
- Native authority: `mago-kit` sidecar.
- TUI authority: `packages/tui/src/feature-plugins/open-mago-kit`.
- GUI authority: `packages/gui-plugins/src/open-mago-kit`.
- Toolchain: `bun@1.4.4`.
- Supported host: macOS arm64.

## Product priority

The CLI/TUI is the product. The desktop GUI is a secondary compatibility surface, not a delivery target.

- An unqualified request to open, run, implement, fix or test means CLI/TUI plus sidecar evidence.
- Do not add GUI-first features, GUI-only flows, GUI notifications or desktop validation gates by default.
- A task must explicitly name the GUI as its target before changing `packages/gui-plugins`, `packages/desktop` or the Electron app.
- Acceptance is CLI/TUI behavior backed by the sidecar, even when a matching GUI surface already exists.
- Do not launch the desktop app as a smoke test or use GUI readiness as a success gate.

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
