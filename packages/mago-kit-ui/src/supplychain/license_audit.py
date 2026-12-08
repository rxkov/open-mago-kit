"""License presence audit for package manifests (Syft/Scorecard-adjacent subset, native)."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

try:
    import tomllib
except Exception:  # pragma: no cover
    tomllib = None  # type: ignore


RISKY = {"unlicensed", "proprietary", "commercial", "unknown"}


def audit_licenses(path: str | Path) -> dict[str, Any]:
    root = Path(path)
    files = [root] if root.is_file() else list(root.rglob("package.json")) + list(root.rglob("pyproject.toml")) + list(root.rglob("setup.cfg"))
    findings: list[dict[str, Any]] = []
    packages: list[dict[str, Any]] = []
    for f in files:
        try:
            text = f.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue
        lic = None
        name = f.name
        if f.name == "package.json":
            try:
                data = json.loads(text)
                lic = data.get("license")
                name = data.get("name") or f.name
                if isinstance(lic, dict):
                    lic = lic.get("type")
            except Exception:
                pass
        elif f.name == "pyproject.toml" and tomllib is not None:
            try:
                data = tomllib.loads(text)
                proj = data.get("project") or {}
                lic = proj.get("license")
                name = proj.get("name") or f.name
                if isinstance(lic, dict):
                    lic = lic.get("text") or lic.get("file")
            except Exception:
                pass
        elif f.name == "setup.cfg":
            for line in text.splitlines():
                if line.lower().startswith("license"):
                    parts = line.split("=", 1) if "=" in line else line.split(":", 1)
                    if len(parts) == 2:
                        lic = parts[1].strip()
                        break
        lic_str = str(lic).strip() if lic else ""
        packages.append({"file": str(f), "name": name, "license": lic_str or None})
        if not lic_str:
            findings.append({"severity": "low", "title": "Missing license metadata", "file": str(f), "name": name})
        elif lic_str.lower() in RISKY:
            findings.append({"severity": "medium", "title": "Risky/unknown license", "file": str(f), "name": name, "license": lic_str})
    return {"target": str(root), "packages": packages, "findings": findings, "count": len(findings)}


class LicenseAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="license_audit", description="Audit package manifests for license metadata (Syft/Scorecard-adjacent)", input_types=["path", "file", "directory"], category="supplychain", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = audit_licenses(target)
        return ToolResult(score=max(0, 100 - res["count"] * 15), flags=["license_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    LicenseAudit().main()
