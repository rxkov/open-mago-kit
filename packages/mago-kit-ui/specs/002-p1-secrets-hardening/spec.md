# Feature Spec: P1-01 Secret Scanning Hardening

## Goal
Add a native, testable secret scanning engine under `src/defense/secrets/` with rule-based detection, entropy-based heuristics, false-positive controls, and optional file/git-history scanning interfaces. Keep active verification explicit/off by default.

## Scope
- In scope: rule registry, entropy detector, file/text scanning, git-history scan helper, redacted findings, fixture tests, CLI-compatible integration with existing defense leak scanner.
- Out of scope: AGPL code copying, online verification by default, TUI/agents, credential exfiltration.

## User Stories
- US1: As a developer, I can scan text/files for common secrets and get redacted findings with rule id, location, and confidence.
- US2: As a developer, I can scan git history with bounded commit count and get findings without leaking full secrets in default output.
- US3: As a maintainer, false-positive controls (allowlist patterns/paths/placeholders) reduce noisy matches.

## Acceptance
- `src/defense/secrets/` provides scan API and models.
- Tests cover true/false positives, entropy detection, path/content allowlist, and git-history fixture.
- Existing `defense.commit_leak_scanner_logic` remains compatible or is migrated with tests.
- `python3 -m compileall src -q`, `python3 -m pytest tests/unit -q`, `ruff check .` pass.
