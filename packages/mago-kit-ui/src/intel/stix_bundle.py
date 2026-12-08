"""Build minimal STIX 2.1 bundle from IOCs (MISP/OpenCTI-adjacent subset, native)."""
from __future__ import annotations

import uuid
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

try:
    from intel.ioc.identifier import scan_text
except Exception:  # pragma: no cover
    scan_text = None


def _now() -> str:
    return datetime.now(UTC).isoformat().replace("+00:00", "Z")


def _stix_id(t: str) -> str:
    return f"{t}--{uuid.uuid4()}"


IOC_TO_PATTERN = {
    "ipv4": lambda v: f"[ipv4-addr:value = '{v}']",
    "ipv6": lambda v: f"[ipv6-addr:value = '{v}']",
    "domain": lambda v: f"[domain-name:value = '{v}']",
    "url": lambda v: f"[url:value = '{v}']",
    "email": lambda v: f"[email-addr:value = '{v}']",
    "md5": lambda v: f"[file:hashes.MD5 = '{v}']",
    "sha1": lambda v: f"[file:hashes.'SHA-1' = '{v}']",
    "sha256": lambda v: f"[file:hashes.'SHA-256' = '{v}']",
}


def build_stix_bundle(iocs: list[dict[str, Any]], name: str = "MAGO IOC Bundle") -> dict[str, Any]:
    now = _now()
    objects = []
    for ioc in iocs:
        t = str(ioc.get("type", "")).lower()
        v = str(ioc.get("value", ""))
        if not t or not v:
            continue
        pat_fn = IOC_TO_PATTERN.get(t)
        if not pat_fn:
            continue
        objects.append({
            "type": "indicator",
            "spec_version": "2.1",
            "id": _stix_id("indicator"),
            "created": now,
            "modified": now,
            "name": f"{t}: {v}",
            "pattern": pat_fn(v),
            "pattern_type": "stix",
            "valid_from": now,
        })
    return {"type": "bundle", "id": _stix_id("bundle"), "name": name, "objects": objects}


class StixBundle(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="stix_bundle", description="Build minimal STIX 2.1 bundle from IOC text/file (native subset)", input_types=["text", "file"], category="intel", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        p = Path(target)
        text = p.read_text(encoding="utf-8", errors="ignore") if p.exists() and p.is_file() else target
        iocs: list[dict[str, Any]] = []
        if scan_text is not None:
            res = scan_text(text)
            iocs = [{"type": m.type, "value": m.normalized or m.value} for m in res.matches]
        bundle = build_stix_bundle(iocs)
        return ToolResult(score=min(len(bundle["objects"]) * 10, 100), flags=["stix_bundle"], data=bundle, report={"findings": bundle["objects"][:100]})


if __name__ == "__main__":  # pragma: no cover
    StixBundle().main()
