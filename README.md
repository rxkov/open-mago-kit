<h1 align="center">open-mago-kit</h1>
<p align="center">Open MAGO Kit — a local Mac GUI shell with phosphor theming, typed sidecar contracts and explicit authorization gates. CLI/TUI is secondary.</p>
<p align="center">Provenance, license and compatibility pins live in <code>NOTICE</code>, <code>LICENSE</code>, <code>CHANGELOG.md</code> and the local sidecar configuration.</p>

## Checkout

Public repository: <https://github.com/rxkov/open-mago-kit>, branch `open-mago-kit`.

```bash
git clone https://github.com/rxkov/open-mago-kit.git
```

It can also be checked out beside a local `mago-kit` checkout:

```bash
OPEN_MAGO_KIT_DIR=../open-mago-kit ../mago-kit/scripts/bootstrap-fork.sh
```

## Runtime

- Primary surface: desktop GUI.
- Secondary surface: CLI/TUI.
- Native authority: `packages/mago-kit` (TS contracts/services) + absorbed `packages/mago-kit-ui` (Python engine/CLI).
- TUI authority: `packages/tui/src/feature-plugins/open-mago-kit`.
- GUI authority: `packages/gui-plugins/src/open-mago-kit`.
- Toolchain: `bun@1.4.4`, Node `24.22.3` for desktop packaging.
- Supported host: macOS arm64 (Windows zip build supported via `OPENCODE_TARGET=windows-x64`).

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

## MAGO Kit Features (GUI)

- **WebSec**: local HTTP proxy (`127.0.0.1:<port>`), CONNECT MITM with local CA (`~/.open-mago-kit/websec-ca/ca.crt`), intercept queue (forward/drop), capture by URL, replay, raw repeater send (method/url/headers/body), and scanner/fuzzer actions wired to real mago-kit modules.
- **OSINT**: dynamic module list from `python3 -m mago.cli list` (mago-kit-ui) and real execution via `python3 -m mago.cli run <module> <target> [args]`; output captured as run/finding records.
- **No mock runtime behavior**: GUI actions call real local services; fixtures are test/story only.

## Boundaries

- Surface, command, keybinding and tool catalogs are generated from the sidecar's real interfaces.
- WebSec/OSINT GUI actions execute locally (proxy/CLI) and store redacted evidence.
- Displayed values are schema-backed and redacted where applicable.

## Development

```bash
bun run check
bun run typecheck:tsc
bun script/lint-changed.ts HEAD
```

Run package tests from their package directories; the repository root intentionally disables `bun run test`.

## Desktop Build (Mac)

```bash
export PATH="$HOME/.nvm/versions/node/v24.22.3/bin:$PATH"
OPENCODE_CHANNEL=dev OPENCODE_VERSION=1.18.0 bun run script/install-desktop.ts
```

## API Docs (TypeDoc)

```bash
bun run docs:mago-kit
# output: packages/mago-kit/docs/api
```
