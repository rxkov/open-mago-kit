"""
Module: packages/mago-kit-ui/src/defense/secrets/models.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from hashlib import sha256
from pathlib import Path


def redact_secret(value: str, prefix: int = 4, suffix: int = 4) -> str:
    if len(value) <= prefix + suffix:
        return "*" * len(value)
    return f"{value[:prefix]}...{value[-suffix:]}"


@dataclass(slots=True)
class ScanConfig:
    enable_entropy: bool = False
    entropy_threshold: float = 4.2
    min_entropy_length: int = 20
    allowlist_patterns: list[str] = field(default_factory=list)
    allowlist_paths: list[str] = field(default_factory=list)
    max_file_bytes: int = 1_000_000


@dataclass(slots=True)
class SecretFinding:
    rule: str
    description: str
    source: str
    line: int
    column: int
    redacted: str
    value_hash: str
    confidence: float
    kind: str = "secret"
    commit: str | None = None

    @property
    def value(self) -> str:
        return self.redacted

    def as_dict(self) -> dict[str, object]:
        data = {
            "rule": self.rule,
            "description": self.description,
            "source": self.source,
            "line": self.line,
            "column": self.column,
            "value": self.redacted,
            "redacted": self.redacted,
            "value_hash": self.value_hash,
            "confidence": self.confidence,
            "kind": self.kind,
        }
        if self.commit:
            data["commit"] = self.commit
        return data


def make_finding(*, rule: str, description: str, source: str | Path, line: int, column: int, secret: str, confidence: float, kind: str = "secret", commit: str | None = None) -> SecretFinding:
    return SecretFinding(
        rule=rule,
        description=description,
        source=str(source),
        line=line,
        column=column,
        redacted=redact_secret(secret),
        value_hash=sha256(secret.encode("utf-8", errors="ignore")).hexdigest(),
        confidence=confidence,
        kind=kind,
        commit=commit,
    )
