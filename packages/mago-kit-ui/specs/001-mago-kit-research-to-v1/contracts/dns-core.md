# Contract: DNS Core

## Purpose
Provide a single DNS interface for mago-kit modules, backed by dnspython where available.

## Module
- Target: `src/core/dns/` (package created on implementation)
- Public API (draft):
  - `resolve(name: str, rdtype: str = "A", timeout: float = ...) -> DNSResult`
  - `resolve_many(name: str, rdtypes: list[str]) -> dict[str, DNSResult]`
  - `reverse(ip: str) -> DNSResult`

## Inputs
- `name`: domain or IP (validated/normalized)
- `rdtype`: supported record types `A,AAAA,CNAME,MX,TXT,NS,SOA,CAA,PTR`
- `timeout`: positive float seconds

## Outputs
- `DNSResult` as defined in `data-model.md`
- Errors normalized: timeout, nxdomain, noanswer, servfail, invalid_input, backend_unavailable

## Behavior
- No top-level hard crash if dnspython missing; raise clear `ModuleImportCheck`-style error or
  typed exception when DNS feature invoked.
- Deterministic record normalization (strings, lowercased hostnames where appropriate).
- Optional caching hook, but no hidden global network state.

## TDD
- Mock dnspython resolver responses; no real network in unit tests.
- Characterization tests for migrated call sites before changing them.
