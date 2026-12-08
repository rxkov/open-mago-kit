#!/usr/bin/env python3
"""
threatfox_check.py -- Check IOCs against ThreatFox database (abuse.ch).
Usage: python3 threatfox_check.py <domain|ip|hash>
"""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


def _search_ioc(target: str) -> dict:
    return fetch_json(
        "https://threatfox-api.abuse.ch/api/v1/",
        method="POST",
        data={"query": "search_ioc", "search_term": target},
    )


def _search_hash(target: str) -> dict:
    return fetch_json(
        "https://threatfox-api.abuse.ch/api/v1/",
        method="POST",
        data={"query": "search_hash", "hash": target},
    )


class ThreatFoxCheck(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="threatfox_check",
            description="Check IOCs against ThreatFox threat intelligence database",
            input_types=["domain", "ip", "hash"],
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        is_hash = len(target) in (32, 40, 64) and all(c in "0123456789abcdef" for c in target.lower())
        result = _search_hash(target) if is_hash else _search_ioc(target)

        data = result.get("data", [])
        if not data or result.get("query_status") == "no_result":
            return ToolResult(score=0, data={"target": target, "status": "clean", "iocs": []})

        iocs = data if isinstance(data, list) else [data]
        malware_families = list({i.get("malware", "unknown") for i in iocs})
        threat_types = list({i.get("threat_type", "") for i in iocs if i.get("threat_type")})
        confidence = max((i.get("confidence_level", 0) for i in iocs), default=0)

        score = min(40 + confidence + len(iocs) * 5, 100)

        return ToolResult(
            score=score,
            data={
                "target": target,
                "status": "listed",
                "ioc_count": len(iocs),
                "malware_families": malware_families,
                "threat_types": threat_types,
                "confidence": confidence,
                "iocs": iocs[:10],
            },
            flags=["threatfox_hit"],
        )


if __name__ == "__main__":  # pragma: no cover
    ThreatFoxCheck().main()  # pragma: no cover
