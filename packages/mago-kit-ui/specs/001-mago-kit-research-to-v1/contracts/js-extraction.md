# Contract: JS Endpoint/Secret Extraction

## Purpose
Extract endpoints and secrets from JS/text content statically.

## Module
- Target: extend `src/web/js_secrets.py` or add `src/web/js/extract.py`.
- Public API:
  - `extract(text: str, source: str = "<memory>") -> list[JSFinding]`
  - `extract_file(path: str) -> list[JSFinding]`

## Behavior
- No JS execution.
- Endpoint regexes inspired by LinkFinder (MIT) with context capture.
- Secret regexes reuse/harden existing js_secrets patterns.
- Deduplicate by normalized value+kind+source.
- Confidence/rule tagging.

## TDD
- >=5 minified/realistic JS fixtures.
- Context present and bounded.
- No duplicate findings for same endpoint.
