"""SAST models."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class SASTFinding:
    rule_id: str
    severity: str
    confidence: str
    file: str
    line: int
    message: str
    col: int | None = None
    snippet: str | None = None
    cwe: str | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "rule_id": self.rule_id,
            "severity": self.severity,
            "confidence": self.confidence,
            "file": self.file,
            "line": self.line,
            "col": self.col,
            "message": self.message,
            "snippet": self.snippet,
            "cwe": self.cwe,
        }


@dataclass
class SASTReport:
    target: str
    findings: list[SASTFinding] = field(default_factory=list)
    scanned_files: int = 0
    errors: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "target": self.target,
            "findings": [f.to_dict() for f in self.findings],
            "scanned_files": self.scanned_files,
            "errors": list(self.errors),
        }
