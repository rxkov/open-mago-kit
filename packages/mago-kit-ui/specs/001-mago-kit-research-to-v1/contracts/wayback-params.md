# Contract: Wayback Parameter Mining

## Purpose
Mine historical URLs with query parameters from Wayback CDX for a scoped domain.

## Module
- Target: `src/recon/url/wayback_params.py`.
- Public API:
  - `mine(domain: str, *, placeholder: str = "FUZZ", limit: int = 10000) -> list[WaybackParamRecord]`
  - `normalize_url(url: str, placeholder: str = "FUZZ") -> str | None`

## Behavior
- Input scope validated (domain/host only; no arbitrary URL fetch outside CDX query construction).
- Filter noisy extensions by configurable default set.
- Canonicalize query params with placeholder values.
- Deduplicate normalized URLs.
- Network call isolated behind injectable fetcher for tests.

## TDD
- Mock CDX response lines.
- >=5 fixtures: dedupe, extension filter, placeholder, malformed line, limit.
