"""
Module: packages/mago-kit-ui/src/web/tls/models.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime


@dataclass(slots=True)
class CertInfo:
    subject: dict[str, str] = field(default_factory=dict)
    issuer: dict[str, str] = field(default_factory=dict)
    sans: list[str] = field(default_factory=list)
    not_before: datetime | None = None
    not_after: datetime | None = None
    serial: str | None = None
    fingerprint_sha256: str | None = None
    raw_pem: str | None = None

    @property
    def subject_cn(self) -> str | None:
        return self.subject.get("commonName") or self.subject.get("CN")

    @property
    def issuer_name(self) -> str | None:
        return self.issuer.get("organizationName") or self.issuer.get("commonName") or self.issuer.get("O")


@dataclass(slots=True)
class HostnameValidation:
    ok: bool
    reason: str


@dataclass(slots=True)
class TlsFinding:
    code: str
    severity: str
    title: str
    detail: str


@dataclass(slots=True)
class TlsProbeResult:
    host: str
    port: int
    protocol: str | None
    cipher: str | None
    cert: CertInfo | None
    score: int
    findings: list[TlsFinding] = field(default_factory=list)

    def as_dict(self) -> dict[str, object]:
        return {
            "host": self.host,
            "port": self.port,
            "protocol": self.protocol,
            "cipher": self.cipher,
            "score": self.score,
            "cert": {
                "subject": self.cert.subject if self.cert else {},
                "issuer": self.cert.issuer if self.cert else {},
                "sans": self.cert.sans if self.cert else [],
                "not_before": self.cert.not_before.isoformat() if self.cert and self.cert.not_before else None,
                "not_after": self.cert.not_after.isoformat() if self.cert and self.cert.not_after else None,
                "serial": self.cert.serial if self.cert else None,
                "fingerprint_sha256": self.cert.fingerprint_sha256 if self.cert else None,
                "cn": self.cert.subject_cn if self.cert else None,
            },
            "findings": [f.__dict__ for f in self.findings],
        }
