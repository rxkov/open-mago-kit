"""Parse dependency manifests/lockfiles into normalized package inventory (native)."""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def load_inventory(path: str | Path) -> list[dict[str, Any]]:
    p = Path(path)
    text = p.read_text(encoding="utf-8", errors="ignore")
    if p.name == "package.json":
        data = json.loads(text)
        pkgs = []
        for sec in ["dependencies", "devDependencies"]:
            for n, v in (data.get(sec) or {}).items():
                if isinstance(v, str):
                    pkgs.append({"name": n, "version": v.lstrip("^~>=< "), "ecosystem": "npm"})
        return pkgs
    if p.name.startswith("requirements"):
        pkgs = []
        for line in text.splitlines():
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            m = re.match(r"([A-Za-z0-9_.\-]+)==([A-Za-z0-9_.\-]+)", line)
            if m:
                pkgs.append({"name": m.group(1), "version": m.group(2), "ecosystem": "pypi"})
        return pkgs
    if p.name == "package-lock.json":
        try:
            data = json.loads(text)
        except Exception:
            return []
        pkgs = []
        pkgs_obj = data.get("packages") or {}
        if isinstance(pkgs_obj, dict) and pkgs_obj:
            for k, v in pkgs_obj.items():
                if not isinstance(v, dict):
                    continue
                name = v.get("name") or (k.split("node_modules/")[-1] if "node_modules/" in k else k)
                ver = v.get("version")
                if name and ver and name != "":
                    pkgs.append({"name": name, "version": str(ver), "ecosystem": "npm"})
            if pkgs:
                return pkgs
        deps = data.get("dependencies") or {}

        def _walk(deps):
            for n, v in (deps or {}).items():
                if isinstance(v, dict):
                    ver = v.get("version")
                    if ver:
                        pkgs.append({"name": n, "version": str(ver), "ecosystem": "npm"})
                    _walk(v.get("dependencies"))

        _walk(deps)
        return pkgs
    if p.name == "Pipfile.lock":
        try:
            data = json.loads(text)
        except Exception:
            return []
        pkgs = []
        for sec in ["default", "develop"]:
            for n, v in (data.get(sec) or {}).items():
                if isinstance(v, dict):
                    ver = str(v.get("version", "")).lstrip("=")
                    if ver:
                        pkgs.append({"name": n, "version": ver, "ecosystem": "pypi"})
        return pkgs
    if p.name == "poetry.lock":
        pkgs = []
        cur: dict[str, str] = {}
        for line in text.splitlines():
            if line.strip().startswith("[[package]]"):
                if cur.get("name") and cur.get("version"):
                    pkgs.append({"name": cur["name"], "version": cur["version"], "ecosystem": "pypi"})
                cur = {}
                continue
            m = re.match(r'^name\s*=\s*"([^"]+)"', line.strip())
            if m:
                cur["name"] = m.group(1)
            m = re.match(r'^version\s*=\s*"([^"]+)"', line.strip())
            if m:
                cur["version"] = m.group(1)
        if cur.get("name") and cur.get("version"):
            pkgs.append({"name": cur["name"], "version": cur["version"], "ecosystem": "pypi"})
        return pkgs
    try:
        data = json.loads(text)
        if isinstance(data, list):
            return data
        if isinstance(data, dict) and isinstance(data.get("packages"), list):
            return data["packages"]
    except Exception:
        pass
    return []


class LockfileInventory(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="lockfile_inventory",
            description="Parse manifests/lockfiles into normalized package inventory",
            input_types=["file", "path"],
            category="supplychain",
            mode="passive",
            credit_cost=3,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        inv = load_inventory(target)
        return ToolResult(score=min(len(inv), 100), flags=["lockfile_inventory"], data={"target": target, "inventory": inv, "count": len(inv)}, report={"findings": inv[:200]})


if __name__ == "__main__":  # pragma: no cover
    LockfileInventory().main()
