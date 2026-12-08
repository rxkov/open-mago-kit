"""Secret scanning CLI (Gitleaks/TruffleHog/Secretlint-inspired, native)."""
from __future__ import annotations

from pathlib import Path

from core.contracts import ToolBase, ToolMeta, ToolResult
from defense.secrets.models import ScanConfig
from defense.secrets.scanner import scan_file, scan_paths


class SecretsScan(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="secrets_scan", description="Scan files for secrets/tokens/keys (Gitleaks/TruffleHog-inspired)", input_types=["file", "path", "directory"], category="defense", mode="passive", credit_cost=10)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        entropy = "--entropy" in flags
        cfg = ScanConfig(enable_entropy=entropy)
        p = Path(target)
        if p.is_dir():
            files = [f for f in p.rglob("*") if f.is_file()]
            findings = scan_paths(files, config=cfg)
        else:
            findings = scan_file(p, config=cfg)
        data = [f.as_dict() for f in findings]
        return ToolResult(score=min(len(data) * 10, 100), flags=["secrets_scan"], data={"findings": data, "count": len(data)}, report={"findings": data})


if __name__ == "__main__":  # pragma: no cover
    SecretsScan().main()
