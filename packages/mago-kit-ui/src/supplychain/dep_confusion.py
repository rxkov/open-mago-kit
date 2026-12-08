"""Dependency confusion risk heuristics (supply chain, native).

Flags risky manifest patterns: unscoped internal-looking names, HTTP/git deps,
unpinned registries. Heuristic subset.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

INTERNAL_HINTS = re.compile(r"(?i)(^|[-_])(internal|corp|private|intranet|local)([-_]|$)")


def audit_dep_confusion(path: str | Path) -> dict[str, Any]:
    root = Path(path)
    files = [root] if root.is_file() else list(root.rglob("package.json")) + list(root.rglob("requirements*.txt")) + list(root.rglob("pyproject.toml"))
    findings: list[dict[str, Any]] = []
    for f in files:
        try:
            text = f.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue
        if f.name == "package.json":
            try:
                data = json.loads(text)
            except Exception:
                continue
            for sec in ["dependencies", "devDependencies", "optionalDependencies"]:
                for name, ver in (data.get(sec) or {}).items():
                    if not isinstance(ver, str):
                        continue
                    if ver.startswith(("http://", "git+http://")):
                        findings.append({"severity": "medium", "title": "Insecure dependency URL", "detail": f"{name}: {ver}", "file": str(f)})
                    if ver.startswith(("git+", "github:", "file:")):
                        findings.append({"severity": "low", "title": "Non-registry dependency source", "detail": f"{name}: {ver}", "file": str(f)})
                    if "/" not in name and INTERNAL_HINTS.search(name):
                        findings.append({"severity": "medium", "title": "Potential internal package name unscoped", "detail": f"{name} in {sec}", "file": str(f)})
        if f.name.startswith("requirements"):
            for i, line in enumerate(text.splitlines(), 1):
                line = line.strip()
                if line.startswith(("http://", "git+http://")):
                    findings.append({"severity": "medium", "title": "Insecure dependency URL", "detail": line, "file": str(f), "line": i})
                if line.startswith(("git+", "--extra-index-url", "--index-url http://")):
                    findings.append({"severity": "medium", "title": "Risky pip dependency/index source", "detail": line, "file": str(f), "line": i})
    return {"target": str(root), "count": len(findings), "findings": findings}


class DepConfusion(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="dep_confusion", description="Dependency confusion risk heuristics for manifests", input_types=["path", "file", "directory"], category="defense", mode="passive", credit_cost=8)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = audit_dep_confusion(target)
        return ToolResult(score=max(0, 100 - res["count"] * 10), flags=["dep_confusion"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    DepConfusion().main()
