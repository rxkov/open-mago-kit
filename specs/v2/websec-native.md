# Native WebSec and Rotation

Status: **Current operator contract.** WebSec evidence capture belongs in the `mago-kit` sidecar and Core tool layer. Key/fingerprint rotation belongs to the global OpenCode CLI plugin set. Neither depends on a model call.

## Scope Boundary

WebSec is a native CLI/sidecar capability. `packages/mago-kit/websec` owns capture, replay, drop, redaction, scope decisions, and the in-memory record buffer. `packages/core/src/tool/plugin/websec.ts` exposes the narrow evidence-recording tool. GUI panels are parity surfaces; they never own WebSec behavior or rotation policy.

## Model Discovery and Publication

The model-facing tool must be discoverable without an external skill file. `WebSecTool.Plugin` registers a `websec` skill whose body instructs the model to call the direct, non-Code-Mode tool. The built-in agent keeps its existing permission rules; WebSec does not grant itself to the Explore agent.

The wire contract is `WebSec.Evidence` in `packages/schema/src/websec.ts` and the RPC definition `opencode.websec` publishes `evidence` after the tool's permission check succeeds. The tool emits a fresh ID, HTTP method, redacted URL, optional status, severity, finding ID, title, request ID, pane ID, and ISO occurrence time. Credential-like query parameters are replaced with `[REDACTED]` before publication. Publication failure is logged and never turns a permitted evidence call into a model-visible failure; a denied call emits nothing.

The app subscribes through each live server's `client.rpc(WebSec.Definition).events.on("evidence", ...)` and forwards the event to `WebSecIpc.record`. Main creates a native-sourced `WebSecRecord` with `recorded_by: "native"`, `state: "forwarded"`, and no HTTP request of its own. Records carrying a finding ID become scanner findings immediately unless they are denied or dropped. The GUI never infers WebSec activity from chat text.

Rotation is a global CLI concern. The installed global plugin set lives in `~/.config/opencode`. `cli.json` registers the TUI adapter, and `opencode.json` registers the server adapter:

```json
{
  "plugins": ["@dmmop/opencode-key-rotator"]
}
```

`cli.json` keeps `@dmmop/opencode-key-rotator/tui`. Both are required: the TUI adapter provides `/key-switch` and `/key-status`, while the server adapter rotates on native OpenCode retry/error events. Do not reimplement rotation inside WebSec or route it through an LLM.

## Operator Laws

- A request for WebSec does not authorize branding, theme, system-prompt, TUI-logo, CLI-command, or app-shell changes. Treat those as unrelated regressions.
- Rotation must stay native and event-driven. It must not consume model tokens, add a model tool for fingerprint rotation, or depend on an agent deciding to rotate.
- Diagnose before restoring. Classify the working-tree diff into WebSec work, unrelated changes, and auto-fix noise; restore only the specific hunks proven unrelated.
- Do not run a global `oxlint --fix` or broad formatter as part of a feature change. If a global fix is ever approved, keep it in a separate change from the feature.
- A source build is not an installed build. Always verify the bundled CLI version and the installed app separately.
- GUI acceptance never replaces CLI/TUI acceptance evidence.

## Free-tier Version Contract

The free-tier proxy rejects a CLI whose version is lower than `1.18.0`. The CLI sends `opencode/${channel}/${version}/${name}` as its user agent, so a prod build made without `OPENCODE_VERSION` reports `0.0.0-prod-<build-number>` and fails with:

```text
OpenCode 1.18.0 or newer is required to use the free tier
```

Never build a prod desktop app without an explicit version. Use:

```sh
export OPENCODE_CHANNEL=prod
export OPENCODE_VERSION=1.18.0
export OPENCODE_TARGET=darwin-arm64
```

## Build and Install Gate

1. Build the CLI from `packages/cli`:

   ```sh
   OPENCODE_CHANNEL=prod OPENCODE_VERSION=1.18.0 OPENCODE_TARGET=darwin-arm64 bun run build
   ./dist/cli-darwin-arm64/bin/opencode --version
   ```

   The result must be `opencode v1.18.0`.

2. Build the desktop app from `packages/desktop`:

   ```sh
   OPENCODE_CHANNEL=prod OPENCODE_VERSION=1.18.0 OPENCODE_TARGET=darwin-arm64 bun run build
   ```

   Verify `packages/desktop/resources/opencode-cli.version` is `1.18.0`.

3. Package with the explicit product icon:

   ```sh
   OPENCODE_CHANNEL=prod OPENCODE_VERSION=1.18.0 OPENCODE_TARGET=darwin-arm64 \
     bunx electron-builder --mac --arm64 --publish never \
     --config electron-builder.config.ts --dir \
     -c.mac.identity=null -c.mac.icon=icons/prod/icon.icns
   ```

4. Quit the running app, replace `/Applications/Open MAGO Kit.app`, kill any old `opencode-cli serve --service` process, and remove a stale prod registration when its version is not `1.18.0`:

   ```sh
   rm -f ~/.local/state/opencode/service-prod.json
   ```

5. Verify the installed binary, not just the source tree:

   ```sh
   "/Applications/Open MAGO Kit.app/Contents/Resources/opencode-cli" --version
   ```

   The result must be `opencode v1.18.0`.

6. Verify the global plugin entries resolve from `~/.config/opencode`. Do not edit generated SDK files or add Changesets.

## File Map

- `packages/schema/src/websec.ts`: `WebSec.Evidence` and the `opencode.websec` RPC definition.
- `packages/mago-kit/websec/contract.ts`: WebSec wire schemas, native evidence request, and reason codes.
- `packages/mago-kit/websec/service.ts`: native capture/replay/drop/record service, redaction, scope filtering.
- `packages/core/src/tool/plugin/websec.ts`: narrow Core evidence tool, discoverability skill, and event publisher.
- `packages/gui-plugins/src/open-mago-kit/renderer.tsx`: live RPC subscription that forwards native evidence to the IPC.
- `packages/gui-plugins/src/open-mago-kit/main.ts`: `WebSecIpc.record` implementation.
- `packages/gui-plugins/src/open-mago-kit/websec.tsx`: GUI parity workbench.
- `packages/script/src/index.ts`: version derivation from `OPENCODE_VERSION`.
- `packages/core/src/app.ts`: user-agent construction.
- `packages/desktop/script/build.ts`: copies the built CLI into desktop resources.
- `packages/desktop/script/utils.ts`: channel and target resolution.
- `~/.config/opencode/opencode.json`: server-side global plugin registration.
- `~/.config/opencode/cli.json`: TUI-side global plugin registration.
- `~/.config/opencode/opencode-key-rotator.json`: rotation policy, cooldowns, and providers.

## Acceptance Evidence

WebSec opens as a closable panel backed by native `recorded_by: "native"` records. A model can call `websec` directly from the built-in tool list; the call is advertised by the built-in `websec` skill and a permitted call appears in the panel through `rpc.opencode.websec.evidence` with credential-like query values redacted. A permitted call with `finding_id`, `severity`, and `title` appears immediately in the scanner findings. The chat and new-session screens keep their `HEAD` styling and are not treated as WebSec surfaces. A WebSec or rotation change leaves branding, theme, system-prompt, and TUI-logo files untouched.

`opencode --version` reports `1.18.0` in source, desktop resources, and the installed app. A successful install leaves no stale `0.0.0-prod-*` service process, and both OpenCode config documents register their respective rotation plugin adapters.
