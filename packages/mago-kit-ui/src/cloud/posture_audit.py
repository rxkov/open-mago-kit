"""Cloud posture config audit (Prowler/ScoutSuite-inspired subset, native).

Scans local cloud config JSON for common misconfigurations (S3, SG, IAM wildcard, CloudTrail).
"""
from __future__ import annotations

import json
from pathlib import Path

from cloud.posture.scanner import scan_config
from core.contracts import ToolBase, ToolMeta, ToolResult


class PostureAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="posture_audit", description="Audit local cloud config JSON for common misconfigurations (Prowler/ScoutSuite-inspired)", input_types=["file", "path", "json"], category="cloud", mode="passive", credit_cost=10)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        p = Path(target)
        if p.exists() and p.is_file():
            cfg = json.loads(p.read_text(encoding="utf-8", errors="ignore"))
        else:
            cfg = json.loads(target)
        findings = [f.as_dict() if hasattr(f, "as_dict") else f.__dict__ for f in scan_config(cfg)]
        score = min(len(findings) * 15, 100)
        return ToolResult(score=score, flags=["posture_audit"], data={"findings": findings, "count": len(findings)}, report={"findings": findings})


if __name__ == "__main__":  # pragma: no cover
    PostureAudit().main()
