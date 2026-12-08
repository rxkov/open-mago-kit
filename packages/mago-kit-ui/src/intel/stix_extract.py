"""STIX 2.1 indicator/observable extractor (MITRE CTI/MISP/OpenCTI-adjacent subset, native)."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def _as_list(v):
    if v is None:
        return []
    return v if isinstance(v, list) else [v]


def extract_stix(obj: Any) -> dict[str, Any]:
    if isinstance(obj, (str, Path)):
        p = Path(obj)
        if p.exists() and p.is_file():
            obj = json.loads(p.read_text(encoding="utf-8", errors="ignore"))
        else:
            obj = json.loads(str(obj))
    objects = []
    if isinstance(obj, dict):
        if isinstance(obj.get("objects"), list):
            objects = obj["objects"]
        elif obj.get("type"):
            objects = [obj]
    elif isinstance(obj, list):
        objects = obj

    indicators = []
    observables = []
    ttps = []
    identities = []
    relationships = []
    for o in objects:
        if not isinstance(o, dict):
            continue
        t = o.get("type")
        base = {"id": o.get("id"), "type": t, "name": o.get("name"), "created": o.get("created"), "modified": o.get("modified")}
        if t == "indicator":
            indicators.append({**base, "pattern": o.get("pattern"), "pattern_type": o.get("pattern_type"), "valid_from": o.get("valid_from"), "indicator_types": o.get("indicator_types", [])})
        elif t in {"malware", "attack-pattern", "tool", "campaign", "intrusion-set", "threat-actor"}:
            ttps.append({**base, "description": (o.get("description") or "")[:300], "aliases": o.get("aliases", []), "kill_chain_phases": o.get("kill_chain_phases", [])})
        elif t == "observed-data":
            observables.append({**base, "first_observed": o.get("first_observed"), "last_observed": o.get("last_observed"), "object_refs": o.get("object_refs", []), "objects": o.get("objects", {})})
        elif t == "identity":
            identities.append({**base, "identity_class": o.get("identity_class")})
        elif t == "relationship":
            relationships.append({**base, "relationship_type": o.get("relationship_type"), "source_ref": o.get("source_ref"), "target_ref": o.get("target_ref")})
        elif t in {"ipv4-addr", "ipv6-addr", "domain-name", "url", "file", "email-addr"}:
            observables.append({**base, "value": o.get("value"), "hashes": o.get("hashes", {})})
    return {
        "total_objects": len(objects),
        "indicators": indicators,
        "observables": observables,
        "ttps": ttps,
        "identities": identities,
        "relationships": relationships,
        "counts": {
            "indicators": len(indicators),
            "observables": len(observables),
            "ttps": len(ttps),
            "identities": len(identities),
            "relationships": len(relationships),
        },
    }


class StixExtract(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="stix_extract",
            description="Extract indicators/observables/TTPs from STIX 2.1 JSON (native subset)",
            input_types=["file", "path", "json"],
            category="intel",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = extract_stix(target)
        score = min(res["counts"]["indicators"] * 5 + res["counts"]["ttps"] * 3, 100)
        return ToolResult(score=score, flags=["stix_extract"], data=res, report={"findings": res["indicators"][:200]})


if __name__ == "__main__":  # pragma: no cover
    StixExtract().main()
