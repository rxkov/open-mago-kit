# V2 Shell Copilot (Composer `!` Mode)

Status: **Draft**. This document defines expected behavior for dynamic shell command suggestions in the composer shell mode (`!`). Protocol/Schema/Core ownership follows the repo’s authority table in `specs/v2/README.md`.

## Goals

- Provide **intellisense-style, live** command suggestions while the user types in shell mode (`!`), without auto-execution.
- Allow suggestions from multiple sources (history, file/path, conversation context, workspace/scope context) and **not limited to pre-planned commands**.
- Let the user enable/disable the feature with an explicit UI control (a “Copilot / Hands-on” toggle placed near existing composer controls such as agent/model selection).

## Non-goals

- Replacing or embedding suggestions inside the arbitrary embedded PTY/`tmux` terminal surface in this phase (composer `!` is the primary surface).
- Auto-running suggested commands.
- Full parity with every terminal emulator autocomplete behavior.

## User-facing behavior

### Activation

- A composer-level toggle (e.g. **Copilot**) controls whether shell suggestions are shown in `!` (shell) mode. When off, shell mode behaves like the current minimal shell input (no AI/history suggestion popover beyond existing behavior unless specified otherwise).
- The toggle’s default state is a product decision; the initial implementation should default to **on** for new sessions/workspaces unless a persisted setting says otherwise.

### Suggestion UX (shell mode)

- Suggestions appear as the user types (debounced). They must not block typing.
- Presentation: a dropdown list and, when unambiguous, an optional inline ghost suggestion (Tab/Right to accept). Exact visuals follow app UI patterns.
- Accept: `Tab` (or explicit accept action). Navigate: arrow keys. Dismiss: `Esc` (if popover open, dismiss popover first; if empty input rules for exiting shell mode still apply as today).
- Sources (initial):
  1. **Shell history** (per mode/project context as already modeled for composer history).
  2. **File/path completion** when the token is path-like (`/`, `./`, `~/`, common extensions in cwd context).
  3. **AI contextual suggestions** derived from recent conversation messages and current shell input, subject to privacy/redaction rules below.

### Safety and privacy

- Suggestions are text the user may edit or discard. Never executed implicitly.
- AI requests must be rate-limited and cancellable when the user keeps typing.
- Do not send secrets/env values into suggestion prompts by default; redact obvious tokens when feasible.
- Suggestions that imply destructive actions should be clearly reviewable (no hidden execution). Server/agent still enforce tool policy if the user later asks the agent to run something separately.

### Relationship to agent shell tool

- This feature augments the **composer `!` shell submission path** (existing `session.api.shell(...)` flow). It does not replace the agent `shell` tool.

## Architecture (guidance)

- **State machine**: extend composer interaction/suggestion state (pure transitions in `packages/app/src/composer/suggestions/machine.ts`) with a shell suggestion mode/popover type and events for suggestion lifecycle.
- **Providers**: a composable suggestion pipeline (history, path, AI) with deterministic ordering and scoring; AI is optional and async.
- **UI**: reuse `ComposerEditorPopover` patterns in `packages/app/src/composer/editor/editor.tsx`; integrate with existing editor/key handling in `editor/interaction.ts`.
- **Settings**: persisted toggle state (follow existing app settings/store conventions).
- **AI backend**: use the app’s existing LLM/session infrastructure where appropriate; suggestions are best-effort and non-blocking.

## Testing (TDD/SDD alignment)

- Unit tests for pure transitions (machine) covering: entering/leaving shell with copilot on/off, popover open/close, accept/dismiss, stale async results ignored.
- Integration/component tests where practical for editor popover behavior in shell mode.
- Tests must not depend on real network by default; mock AI/path providers in unit tests.

## Open questions

- Exact placement and visual design of the bottom-bar toggle (must match adjacent controls).
- Whether “AI contextual” suggestions may call a dedicated lightweight model vs reuse current session model routing.
- Exact redaction policy for conversation history sent to suggestion providers.
