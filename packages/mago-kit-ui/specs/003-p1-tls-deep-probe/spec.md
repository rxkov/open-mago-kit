# Feature Spec: P1-02 TLS/Cert Deep Probe

## Goal
Provide a native TLS/certificate deep probe module at `src/web/tls/` using stdlib/allowed libs. Parse cert chain metadata, expiry, hostname/SAN matching, protocol/cipher inventory, and normalize findings.

## Scope
- In: cert parsing (PEM/DER), chain summary, expiry/validity, hostname/SAN validation, protocol/cipher inventory via stdlib ssl, offline fixture tests, CLI/API compatibility for existing `web.tls_probe`.
- Out: AGPL code, active exploitation, network scanner orchestration beyond single target probe, dependency on sslyze.

## Acceptance
- `src/web/tls/` exposes structured probe/analyze API.
- Offline cert fixture tests pass; hostname mismatch/expiry/SAN covered.
- Existing `web.tls_probe` remains functional (delegates/compatible).
- `compileall`, `pytest tests/unit`, `ruff check .` pass.
