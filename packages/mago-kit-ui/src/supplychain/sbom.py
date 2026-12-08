"""Lightweight SBOM generator (Syft-inspired, native).

Scans dependency manifests and produces a simple CycloneDX-like SBOM structure.
Supports: requirements.txt, pyproject.toml (basic), package.json, go.mod.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def _parse_requirements(text: str) -> list[dict[str, Any]]:
    comps = []
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#") or line.startswith("-"):
            continue
        m = re.match(r"^([A-Za-z0-9_.\-]+)\s*(?:([=<>!~]+)\s*([A-Za-z0-9_.\-]+))?", line)
        if m:
            name = m.group(1)
            ver = m.group(3) or ""
            comps.append({"type": "library", "name": name, "version": ver, "purl": f"pkg:pypi/{name.lower()}" + (f"@{ver}" if ver else "")})
    return comps


def _parse_package_json(text: str) -> list[dict[str, Any]]:
    comps = []
    try:
        data = json.loads(text)
    except Exception:
        return comps
    for section in ("dependencies", "devDependencies"):
        deps = data.get(section, {}) or {}
        if isinstance(deps, dict):
            for name, ver in deps.items():
                ver = str(ver).lstrip("^~>=< ")
                comps.append({"type": "library", "name": name, "version": ver, "purl": f"pkg:npm/{name}@{ver}" if ver else f"pkg:npm/{name}"})
    return comps


def _parse_go_mod(text: str) -> list[dict[str, Any]]:
    comps = []
    for line in text.splitlines():
        line = line.strip()
        if line.startswith("require "):
            line = line[len("require "):]
        m = re.match(r"^([^\s]+)\s+v([0-9][^\s]+)", line)
        if m and "/" in m.group(1):
            name, ver = m.group(1), "v" + m.group(2)
            comps.append({"type": "library", "name": name, "version": ver, "purl": f"pkg:golang/{name}@{ver}"})
    return comps


def _parse_pyproject(text: str) -> list[dict[str, Any]]:
    comps = []
    block = re.search(r"dependencies\s*=\s*\[(.*?)\]", text, re.S)
    if not block:
        return comps
    for m in re.finditer(r'"([^"]+)"|\'([^\']+)\'', block.group(1)):
        dep = m.group(1) or m.group(2)
        pm = re.match(r"^([A-Za-z0-9_.\-]+)", dep)
        if pm:
            name = pm.group(1)
            vm = re.search(r"([0-9]+(?:\.[0-9]+)*)", dep)
            ver = vm.group(1) if vm else ""
            comps.append({"type": "library", "name": name, "version": ver, "purl": f"pkg:pypi/{name.lower()}" + (f"@{ver}" if ver else "")})
    return comps


PARSERS = {
    "requirements.txt": _parse_requirements,
    "package.json": _parse_package_json,
    "go.mod": _parse_go_mod,
    "pyproject.toml": _parse_pyproject,
}


def generate_sbom(path: str | Path) -> dict[str, Any]:
    root = Path(path)
    files = [root] if root.is_file() else [p for p in root.rglob("*") if p.is_file()]
    components: list[dict[str, Any]] = []
    manifests: list[str] = []
    seen = set()
    for f in files:
        parser = PARSERS.get(f.name)
        if not parser:
            continue
        try:
            text = f.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue
        manifests.append(str(f))
        for c in parser(text):
            key = (c.get("purl"), c.get("name"), c.get("version"))
            if key in seen:
                continue
            seen.add(key)
            c["source"] = str(f)
            components.append(c)
    return {
        "bomFormat": "CycloneDX-like",
        "specVersion": "1.5-compatible-minimal",
        "target": str(root),
        "manifests": manifests,
        "component_count": len(components),
        "components": components,
    }


class SBOMGenerate(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="sbom_generate",
            description="Generate lightweight SBOM from dependency manifests (Syft-inspired)",
            input_types=["path", "directory", "file"],
            category="defense",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = generate_sbom(target)
        return ToolResult(score=min(res["component_count"], 100), flags=["sbom_generate"], data=res, report={"findings": res["components"][:200]})


if __name__ == "__main__":  # pragma: no cover
    SBOMGenerate().main()
