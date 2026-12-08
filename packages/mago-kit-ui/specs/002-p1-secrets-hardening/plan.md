# Plan: P1-01 Secret Scanning Hardening

## SDD
- Spec: `spec.md`
- Tasks: `tasks.md`
- Implement after tests (Red->Green->Refactor).

## Design
- `src/defense/secrets/models.py`: dataclasses for Finding/ScanConfig.
- `src/defense/secrets/rules.py`: curated permissive-rule patterns (AWS/GitHub/Stripe/JWT/private key/etc.).
- `src/defense/secrets/entropy.py`: Shannon entropy + charset/length heuristic.
- `src/defense/secrets/scanner.py`: scan_text/scan_file/scan_paths/scan_git_history; redaction; allowlist.
- `src/defense/secrets/__init__.py`: exports.
- Compat: `defense.commit_leak_scanner_logic` delegates to secrets engine where safe.

## TDD
1. Add failing unit tests for rules, false positives, entropy, file scan, git history.
2. Implement minimal engine.
3. Refactor/compat, run full gates, commit by phase.
