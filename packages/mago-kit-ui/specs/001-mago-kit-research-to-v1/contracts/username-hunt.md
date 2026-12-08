# Contract: Username Hunt v2

## Purpose
Check username existence across a pinned local site manifest.

## Module
- Target: extend `src/recon/enum/username_hunt.py` and/or `username_hunt_core.py`.
- Public API:
  - `hunt(username: str, sites: list[str] | None = None, timeout: float = ..., proxy: str | None = None) -> list[UsernameProbe]`
  - `load_manifest(path: str | None = None) -> dict[str, SiteManifestEntry]`

## Behavior
- Local pinned manifest by default; no remote fetch unless explicit opt-in flag/config.
- Status enum: `claimed`, `available`, `unknown`, `illegal`, `error`.
- Validate username against `regex_check` before request.
- Bounded concurrency; OPSEC/proxy support preserved.
- Redact/sanitize evidence snippets.

## TDD
- Mock HTTP for claimed/available/illegal/error.
- Assert no remote manifest call in default path.
- Schema validation failure test.
