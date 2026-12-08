"""Canonical tool contract for MAGO-KIT.

This module is the single source of truth for the data types and abstract base
class every tool builds on.

Design notes
------------
- No network or subprocess work happens at import time.
- Optional capabilities (geo enrichment, NER, result emission) are imported
  lazily inside the methods that need them.
"""

from __future__ import annotations

import argparse
import json
from abc import ABC, abstractmethod
from dataclasses import asdict, dataclass, field
from typing import Any

from core.output import emit_result as _emit_result
from core.output import resolve_tier


@dataclass
class ToolMeta:
    """Static metadata describing a tool."""

    name: str
    description: str
    input_types: list[str] = field(default_factory=lambda: ["ip"])
    category: str = "osint"
    estimated_duration: int = 30
    mode: str = "passive"
    credit_cost: int = 12


@dataclass
class ToolResult:
    """Structured result returned by every tool."""

    score: int = 0
    tier: str = ""
    flags: list[str] = field(default_factory=list)
    geo: dict[str, Any] | None = None
    data: dict[str, Any] = field(default_factory=dict)
    raw: dict[str, Any] = field(default_factory=dict)
    # Canonical report sections — keyed by section name (dns_records, geolocation, ...).
    # The report_builder merges these generically without per-tool knowledge.
    report: dict[str, Any] = field(default_factory=dict)
    # Auto-extracted IOC entities from output text (populated by emit_result).
    ner_entities: list[dict[str, Any]] = field(default_factory=list)
    # STIX 2.1 bundle (populated on demand via --stix flag).
    stix_bundle: dict[str, Any] | None = None
    # Optional error message for failed tool runs.
    error: str | None = None

    def to_dict(self) -> dict[str, Any]:
        """Serialize to a dict, dropping unset/empty fields.

        ``0`` is preserved because a zero score is meaningful. Other falsey
        values (``""``, ``[]``, ``{}``, ``False``) are dropped to keep the
        canonical envelope compact; use :meth:`to_payload` when every field
        must survive.
        """
        out = asdict(self)
        return {k: v for k, v in out.items() if v or v == 0}

    def to_payload(self) -> dict[str, Any]:
        """Serialize to a dict preserving every explicitly set field."""
        return asdict(self)


def _collect_text_for_ner(result: ToolResult) -> str:
    """Extract all text content from a result for NER scanning."""
    parts: list[str] = []
    for v in result.data.values():
        if isinstance(v, str):
            parts.append(v)
        elif isinstance(v, list):
            for item in v:
                if isinstance(item, str):
                    parts.append(item)
                elif isinstance(item, dict):
                    parts.append(json.dumps(item))
        elif isinstance(v, dict):
            parts.append(json.dumps(v))
    for v in result.report.values():
        if isinstance(v, str):
            parts.append(v)
        elif isinstance(v, dict):
            parts.append(json.dumps(v))
    return " ".join(parts)


class ToolBase(ABC):
    """Abstract base for all tools."""

    @abstractmethod
    def meta(self) -> ToolMeta:
        """Return tool metadata."""

    @abstractmethod
    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        """Run the tool and return a structured result."""

    def enrich_geo(self, target: str) -> dict[str, Any] | None:
        """Fetch geo data for an IP target. Override to customize."""
        from core.http.client import fetch_json

        geo = fetch_json(f"http://ip-api.com/json/{target}?fields=lat,lon,country,countryCode,city")
        if geo and geo.get("lat"):
            return {
                "lat": float(geo["lat"]),
                "lon": float(geo["lon"]),
                "country": geo.get("country", ""),
                "country_code": geo.get("countryCode", ""),
                "city": geo.get("city", ""),
            }
        return None

    def emit_result(self, result: ToolResult, target: str) -> None:
        """Emit the canonical ``RESULT_JSON`` envelope (schema ``mago-kit.result/v1``)."""
        from core.ner import extract_entities

        out = result.to_dict()
        tier = result.tier or resolve_tier(result.score)
        out["tier"] = tier

        # Auto-enrich geo if the tool did not provide it and the target looks like an IP.
        if result.geo is None and "ip" in self.meta().input_types:
            geo = self.enrich_geo(target)
            if geo:
                out["geo"] = geo

        # Auto-extract IOC entities from data fields via NER.
        if not result.ner_entities:
            entities = extract_entities(_collect_text_for_ner(result))
            if entities:
                out["ner_entities"] = entities

        _emit_result(
            self.meta().name or "spy",
            target,
            data=result.data,
            score=result.score,
            tier=tier,
            flags=result.flags,
            geo=out.get("geo"),
            raw=out.get("raw"),
            report=out.get("report"),
            ner_entities=out.get("ner_entities"),
            stix_bundle=out.get("stix_bundle"),
        )

    @staticmethod
    def normalize_flags(flags: list[str] | None) -> list[str]:
        return [str(f) for f in (flags or []) if str(f)]

    def parse_args(self, argv: list[str] | None = None) -> tuple[str, list[str]]:
        """Parse CLI arguments: target + optional flags."""
        m = self.meta()
        parser = argparse.ArgumentParser(description=m.description)
        parser.add_argument("target", help=f"Target ({', '.join(m.input_types)})")
        parser.add_argument("flags", nargs="*", default=[], help="Optional flags")
        args = parser.parse_args(argv)
        return str(args.target), self.normalize_flags(list(args.flags))

    def main(self, argv: list[str] | None = None) -> None:
        """CLI entrypoint: parse args, execute, emit result."""
        target, flags = self.parse_args(argv)
        result = self.execute(target, flags)
        self.emit_result(result, target)


__all__ = ["ToolBase", "ToolMeta", "ToolResult", "resolve_tier"]
