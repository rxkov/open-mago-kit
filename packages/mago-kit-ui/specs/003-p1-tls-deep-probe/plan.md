# Plan: P1-02 TLS/Cert Deep Probe

## Design
- `src/web/tls/models.py`: CertInfo, TlsProbeResult, Finding.
- `src/web/tls/certs.py`: parse PEM/DER cert via ssl._ssl._test_decode_cert fallback + custom PEM parser; extract subject/issuer/SAN/notBefore/notAfter/serial/fingerprint.
- `src/web/tls/probe.py`: connect with stdlib ssl, capture negotiated proto/cipher/cert/chain (where available), evaluate hostname/SAN, expiry, weak protocol/cipher; return structured result.
- `src/web/tls/__init__.py`: exports.
- Compat: `web/tls_probe_core.py` delegates to `web.tls` where appropriate.

## TDD
Red: tests for cert parsing fixtures, hostname validation, expiry findings, protocol scoring. Green: implement. Refactor: compat.
