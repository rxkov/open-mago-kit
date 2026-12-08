# Feature Spec: CLI and Native Expansion

## Goal
Make mago-kit installable/usable as a CLI and add native Python security modules with TDD.

## Scope
- Console script `mago-kit`/`mago` with tool discovery and execution.
- README with install/usage.
- Native web vulnerability detectors: reflected XSS, error-based SQLi, open redirect, basic path traversal indicators. Non-destructive payloads only.
- Directory/content discovery engine using native HTTP.
- Tests for all new code.

## Out of scope
- Agents/TUI, authorization gates, exploit payload delivery, destructive actions.

## Acceptance
- `uv run mago-kit --help` works.
- `uv run pytest -q` passes.
- `uv run ruff check .` passes.
- New modules have unit tests.
