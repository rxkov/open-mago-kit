"""Parse SCA audit reports (pip-audit/npm audit JSON) into normalized findings."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def _norm_severity(s: str | None) -> str:
    s = (s or "unknown").lower()
    if s in {"critical", "high", "medium", "low", "info"}:
        return s
    if s in {"moderate"}:
        return "medium"
    return "unknown"


def parse_pip_audit(data: Any) -> list[dict[str, Any]]:
    # pip-audit --format=json: {"dependencies":[{"name","version","vulns":[{"id","fix_versions","description"}]}]} or list
    deps = data.get("dependencies") if isinstance(data, dict) else data
    findings = []
    for dep in deps or []:
        name = dep.get("name")
        version = dep.get("version")
        for v in dep.get("vulns") or []:
            findings.append({
                "source": "pip-audit",
                "package": name,
                "version": version,
                "id": v.get("id") or v.get("aliases", [None])[0],
                "aliases": v.get("aliases") or [],
                "fix_versions": v.get("fix_versions") or [],
                "severity": _norm_severity(v.get("severity")),
                "description": (v.get("description") or "")[:500],
            })
    return findings


def parse_npm_audit(data: Any) -> list[dict[str, Any]]:
    findings = []
    if not isinstance(data, dict):
        return findings
    # npm audit --json v2: {"vulnerabilities": {"pkg": {"name","severity","via":[...],"fixAvailable"}}}
    vulns = data.get("vulnerabilities")
    if isinstance(vulns, dict):
        for name, v in vulns.items():
            if not isinstance(v, dict):
                continue
            via = v.get("via") or []
            via_ids = []
            for item in via:
                if isinstance(item, dict):
                    via_ids.append(item.get("url") or item.get("source") or item.get("title"))
                elif isinstance(item, str):
                    via_ids.append(item)
            findings.append({
                "source": "npm-audit",
                "package": v.get("name") or name,
                "version": str(v.get("range") or v.get("version") or ""),
                "id": via_ids[0] if via_ids else None,
                "aliases": [x for x in via_ids if x],
                "fix_versions": [str(v["fixAvailable"].get("version"))] if isinstance(v.get("fixAvailable"), dict) and v["fixAvailable"].get("version") else [],
                "severity": _norm_severity(v.get("severity")),
                "description": (str(via[0].get("title", "")) if via and isinstance(via[0], dict) else "")[:500],
            })
        return findings
    # npm audit v1: {"advisories": {"id": {...}}}
    advisories = data.get("advisories")
    if isinstance(advisories, dict):
        for _, a in advisories.items():
            if not isinstance(a, dict):
                continue
            findings.append({
                "source": "npm-audit",
                "package": a.get("module_name"),
                "version": a.get("findings", [{}])[0].get("version") if a.get("findings") else "",
                "id": str(a.get("id")) if a.get("id") else None,
                "aliases": [a.get("cves")] if a.get("cves") else [],
                "fix_versions": [a.get("patched_versions")] if a.get("patched_versions") else [],
                "severity": _norm_severity(a.get("severity")),
                "description": (a.get("title") or "")[:500],
            })
    return findings


def parse_audit_report(path: str | Path) -> dict[str, Any]:
    p = Path(path)
    data = json.loads(p.read_text(encoding="utf-8", errors="ignore"))
    fmt = "unknown"
    findings: list[dict[str, Any]] = []
    if (isinstance(data, dict) and "dependencies" in data) or (isinstance(data, list) and data and isinstance(data[0], dict) and "vulns" in data[0]):
        fmt = "pip-audit"
        findings = parse_pip_audit(data)
    elif isinstance(data, dict) and ("vulnerabilities" in data or "advisories" in data):
        fmt = "npm-audit"
        findings = parse_npm_audit(data)
    else:
        # try both
        findings = parse_pip_audit(data)
        if findings:
            fmt = "pip-audit"
        else:
            findings = parse_npm_audit(data)
            if findings:
                fmt = "npm-audit"
    return {"file": str(p), "format": fmt, "findings": findings, "count": len(findings)}


class AuditParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="audit_parse",
            description="Parse pip-audit/npm audit JSON reports into normalized findings",
            input_types=["file", "path"],
            category="supplychain",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = parse_audit_report(target)
        return ToolResult(score=min(res["count"] * 10, 100), flags=["audit_parse"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    AuditParse().main()
