# Contract: Python AST SAST

## Purpose
Detect risky Python patterns via AST/static rules.

## Module
- Target: `src/defense/sast/` package.
- Public API:
  - `scan_path(path: str) -> SASTReport`
  - `scan_source(source: str, filename: str = "<memory>") -> SASTReport`

## P0 Rules (minimum)
- `PY001` high: `eval`/`exec` usage.
- `PY002` high: `subprocess.*` with `shell=True` or dangerous string command construction.
- `PY003` high/medium: unsafe deserialization/YAML load (`pickle.load/loads`, `yaml.load` without SafeLoader).
- Optional if trivial: weak hashes, hardcoded secret patterns.

## Behavior
- AST-based where possible; no code execution.
- Findings include rule, severity, confidence, file, line, message.
- SARIF/JSON serialization hook compatible with `core.formatters`.

## TDD
- >=3 rule categories, >=2 fixtures each (vulnerable + safe).
- Syntax error files reported as scan errors, not crashes.
