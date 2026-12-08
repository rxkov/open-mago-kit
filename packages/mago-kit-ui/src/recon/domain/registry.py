"""
Module: packages/mago-kit-ui/src/recon/domain/registry.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from typing import Any

from .sources import PassiveSource


class PassiveSourceRegistry:
    def __init__(self) -> None:
        self._sources: dict[str, PassiveSource] = {}

    def register(self, source: PassiveSource) -> None:
        self._sources[source.name] = source

    def collect(self, domain: str) -> dict[str, Any]:
        domain = domain.lower().strip()
        merged: set[str] = set()
        by_source: dict[str, Any] = {}
        for name, src in self._sources.items():
            try:
                res = src.collect(domain)
                merged |= {s.lower().strip() for s in res.subdomains if s}
                by_source[name] = {"count": len(res.subdomains), "provenance": res.provenance}
            except Exception as e:
                by_source[name] = {"count": 0, "error": str(e)}
        return {"domain": domain, "subdomains": sorted(merged), "sources": by_source}
