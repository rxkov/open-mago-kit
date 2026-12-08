"""Local dependency vulnerability matching (Trivy/Grype-inspired subset).

Matches package inventory against a local advisory JSON file. No external DB fetch.
Advisory format: [{"id","package","ecosystem","affected_ranges":[">=1.0,<1.2.3"],"fixed","severity","summary"}]
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def _parse_ver(v: str) -> tuple[int, ...]:
    parts = re.findall(r"\d+", v)
    return tuple(int(p) for p in parts[:4]) or (0,)


def _cmp(a: str, b: str) -> int:
    pa, pb = _parse_ver(a), _parse_ver(b)
    n = max(len(pa), len(pb))
    pa += (0,) * (n - len(pa))
    pb += (0,) * (n - len(pb))
    return (pa > pb) - (pa < pb)


def version_in_ranges(version: str, ranges: list[str]) -> bool:
    # ranges like ">=1.0,<1.2.3" or "==1.2.0" or "<2.0.0"
    for rng in ranges:
        ok = True
        for part in [p.strip() for p in rng.split(",") if p.strip()]:
            m = re.match(r"(<=|>=|==|<|>|!=)\s*(.+)", part)
            if not m:
                continue
            op, ver = m.group(1), m.group(2).strip()
            c = _cmp(version, ver)
            if (op == "==" and c != 0) or (op == "!=" and c == 0) or (op == "<" and c >= 0) or (op == "<=" and c > 0) or (op == ">" and c <= 0) or (op == ">=" and c < 0):
                ok = False
        if ok:
            return True
    return False


def match_vulns(packages: list[dict[str, Any]], advisories: list[dict[str, Any]]) -> list[dict[str, Any]]:
    findings = []
    for pkg in packages:
        name = str(pkg.get("name", "")).lower()
        eco = str(pkg.get("ecosystem", "")).lower()
        ver = str(pkg.get("version", ""))
        if not name or not ver:
            continue
        for adv in advisories:
            if str(adv.get("package", "")).lower() != name:
                continue
            adv_eco = str(adv.get("ecosystem", "")).lower()
            if adv_eco and eco and adv_eco != eco:
                continue
            ranges = adv.get("affected_ranges") or []
            if ranges and not version_in_ranges(ver, ranges):
                continue
            findings.append({
                "id": adv.get("id"), "package": name, "version": ver, "ecosystem": eco or adv_eco,
                "severity": adv.get("severity", "unknown"), "fixed": adv.get("fixed"),
                "summary": adv.get("summary"), "affected_ranges": ranges,
            })
    return findings


def load_inventory(path: str | Path) -> list[dict[str, Any]]:
    from supplychain.lockfile_inventory import load_inventory as _load
    return _load(path)


class VulnMatch(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="vuln_match", description="Match package inventory against local advisory JSON (Trivy/Grype-inspired subset)", input_types=["file", "path"], category="defense", mode="passive", credit_cost=10)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        adv_path = next((f.split("=", 1)[1] for f in flags if f.startswith("--advisories=")), None)
        if not adv_path:
            return ToolResult(score=0, flags=["vuln_match"], data={"error": "missing --advisories=PATH"}, report={"findings": []})
        advisories = json.loads(Path(adv_path).read_text(encoding="utf-8", errors="ignore"))
        if isinstance(advisories, dict):
            advisories = advisories.get("advisories", [])
        inventory = load_inventory(target)
        findings = match_vulns(inventory, advisories)
        return ToolResult(score=min(len(findings) * 20, 100), flags=["vuln_match"], data={"findings": findings, "count": len(findings), "inventory_count": len(inventory)}, report={"findings": findings})


if __name__ == "__main__":  # pragma: no cover
    VulnMatch().main()
