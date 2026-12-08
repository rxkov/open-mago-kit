# Contract: IOC Identifier

## Purpose
Extract and rank indicators of compromise/artifacts from text/files.

## Module
- Target: `src/intel/ioc/` or `src/intel/ioc_identifier.py` (decide at implementation; prefer package only if multiple files)
- Public API:
  - `scan_text(text: str, *, types: list[str] | None = None) -> IOCScanResult`
  - `scan_file(path: str, ...) -> IOCScanResult`

## Inputs
- UTF-8 text or readable file path.
- Optional type filter.

## Outputs
- `IOCScanResult` with `IOCMatch` entries.
- Match fields: type, value, normalized, span, confidence, fragment, rule, tags.

## Behavior
- Deduplicate identical normalized matches in same span/type.
- Demote fragments inside longer words/matches (pyWhat-inspired ranking).
- Validators for checksum-bearing types where feasible (e.g., card-like patterns excluded in P0 unless validated; be conservative).
- No external network.

## TDD
- >=15 fixture cases total: clear positives, false positives, fragments, mixed text.
- Snapshot-like assertions on normalized output.
