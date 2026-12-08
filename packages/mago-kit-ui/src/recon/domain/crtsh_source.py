"""
Module: packages/mago-kit-ui/src/recon/domain/crtsh_source.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from urllib.parse import quote

from core.http.client import fetch_json_detailed

from .sources import SourceResult


class CrtShSource:
    name = "crtsh"

    def __init__(self, timeout: float = 10.0):
        self.timeout = timeout

    def collect(self, domain: str) -> SourceResult:
        url = f"https://crt.sh/?q=%25.{quote(domain, safe='')}&output=json"
        data = fetch_json_detailed(url, timeout=self.timeout)
        subs: set[str] = set()
        rows = data if isinstance(data, list) else []
        for row in rows:
            for value in str(row.get("name_value", "")).splitlines():
                host = value.strip().lower().lstrip("*.")
                if host.endswith(domain.lower()):
                    subs.add(host)
        return SourceResult(
            source=self.name,
            domain=domain,
            subdomains=subs,
            provenance={"url": url, "rows": len(rows)},
        )
