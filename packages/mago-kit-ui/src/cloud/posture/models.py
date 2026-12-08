"""
Module: packages/mago-kit-ui/src/cloud/posture/models.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(slots=True)
class PostureFinding:
    rule_id: str
    severity: str
    provider: str
    resource: str
    title: str
    detail: str
    remediation: str

    def as_dict(self) -> dict[str, str]:
        return {
            "rule_id": self.rule_id,
            "severity": self.severity,
            "provider": self.provider,
            "resource": self.resource,
            "title": self.title,
            "detail": self.detail,
            "remediation": self.remediation,
        }
