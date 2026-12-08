"""CVE lookup helpers (native parsing, injectable fetch for tests)."""
from __future__ import annotations

import re
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

CVE_RE = re.compile(r"\bCVE-\d{4}-\d{4,7}\b", re.I)
FetchFn = Callable[[str], dict[str, Any]]


def extract_cves(text: str) -> list[str]:
    return sorted({m.group(0).upper() for m in CVE_RE.finditer(text or "")})


def _default_fetch(cve: str) -> dict[str, Any]:
    # Offline-safe default: no external dependency. Use --fetch for live CIRCL lookup.
    return {"id": cve, "summary": "", "cvss": None, "source": "local"}


def fetch_circl_cve(cve: str, timeout: int = 15) -> dict[str, Any]:
    cve = cve.upper().strip()
    url = f"https://cve.circl.lu/api/cve/{cve}"
    try:
        r = HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url)
        if int(getattr(r, "status_code", 0) or 0) != 200:
            return {"id": cve, "summary": "", "cvss": None, "source": "circl", "error": f"HTTP {getattr(r, 'status_code', 0)}"}
        data = __import__('json').loads(getattr(r, 'text', '') or '{}')
        if not isinstance(data, dict):
            data = {}
        summary = data.get("summary") or ""
        cvss = data.get("cvss")
        refs = data.get("references") or []
        return {
            "id": cve,
            "summary": str(summary)[:500],
            "cvss": cvss,
            "references": refs[:20] if isinstance(refs, list) else [],
            "source": "circl",
        }
    except Exception as e:
        return {"id": cve, "summary": "", "cvss": None, "source": "circl", "error": str(e)[:200]}


def lookup_cve(cve: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    cve = cve.upper().strip()
    fetch = fetch or _default_fetch
    res = fetch(cve)
    res.setdefault("id", cve)
    return res


class CVELookup(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="cve_lookup",
            description="Extract/normalize CVE IDs; optional live lookup via CIRCL (--fetch)",
            input_types=["text", "cve"],
            category="intel",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        live = "--fetch" in flags
        cves = extract_cves(target) or ([target.upper()] if CVE_RE.fullmatch(target.strip().upper()) else [])
        fetch = fetch_circl_cve if live else _default_fetch
        results = [lookup_cve(c, fetch=fetch) for c in cves]
        return ToolResult(score=100 if results else 0, flags=["cve_lookup"] + (["live"] if live else []), data={"input": target, "cves": results, "count": len(results), "live": live})

