"""Threat actor lookup logic.

Given IOCs (IPs, domains, hashes), queries OTX, ThreatFox and MalwareBazaar
to attribute threat actors, malware families and campaign tags.
"""

import time

from intel._http import IOC_TYPE, detect_ioc_type, http_get, http_post

OTX_BASE = "https://otx.alienvault.com/api/v1/indicators"
THREATFOX_API = "https://threatfox-api.abuse.ch/api/v1/"
MALWAREBAZAAR_API = "https://mb-api.abuse.ch/api/v1/"


_OTX_TYPE_MAP: dict[str, str] = {
    "ip": "IPv4",
    "domain": "domain",
    "md5": "file",
    "sha1": "file",
    "sha256": "file",
    "url": "url",
}


def _query_otx(ioc: str, ioc_type: IOC_TYPE) -> list[dict]:
    otx_type = _OTX_TYPE_MAP.get(ioc_type, "domain")
    url = f"{OTX_BASE}/{otx_type}/{ioc}/general"
    data = http_get(url)
    if "_error" in data:
        return []
    attributions: list[dict] = []
    for pulse in data.get("pulse_info", {}).get("pulses", []):
        tags = pulse.get("tags", [])
        adversary = pulse.get("adversary") or ""
        malware_families = [mf.get("display_name") or mf.get("id", "") for mf in pulse.get("malware_families", [])]
        actor = adversary or pulse.get("author", {}).get("username", "unknown")
        if not actor and not tags and not malware_families:
            continue
        attributions.append(
            {
                "source": "OTX AlienVault",
                "actor": actor,
                "family": ", ".join(malware_families) if malware_families else None,
                "confidence": "medium",
                "tags": tags,
                "pulse_name": pulse.get("name", ""),
                "pulse_id": pulse.get("id", ""),
            }
        )
    return attributions


_THREATFOX_IOC_TYPE_MAP: dict[str, str] = {
    "ip": "search_ioc",
    "domain": "search_ioc",
    "md5": "search_hash",
    "sha1": "search_hash",
    "sha256": "search_hash",
    "url": "search_ioc",
}


def _query_threatfox(ioc: str, ioc_type: IOC_TYPE) -> list[dict]:
    query_type = _THREATFOX_IOC_TYPE_MAP.get(ioc_type, "search_ioc")
    payload: dict = {"query": query_type}
    if query_type == "search_hash":
        payload["hash"] = ioc
    else:
        payload["search_term"] = ioc
    data = http_post(THREATFOX_API, payload)
    if "_error" in data or data.get("query_status") != "ok":
        return []
    attributions: list[dict] = []
    for item in data.get("data", []) or []:
        malware = item.get("malware_printable") or item.get("malware", "unknown")
        confidence_raw = item.get("confidence_level", 50)
        confidence = "high" if confidence_raw >= 75 else "medium" if confidence_raw >= 40 else "low"
        attributions.append(
            {
                "source": "ThreatFox",
                "actor": item.get("reporter", "unknown"),
                "family": malware,
                "confidence": confidence,
                "tags": item.get("tags") or [],
                "threat_type": item.get("threat_type", ""),
                "ioc_id": item.get("id", ""),
            }
        )
    return attributions


_HASH_QUERY_MAP: dict[str, str] = {"md5": "get_info", "sha1": "get_info", "sha256": "get_info"}


def _query_malwarebazaar(ioc: str, ioc_type: IOC_TYPE) -> list[dict]:
    if ioc_type not in _HASH_QUERY_MAP:
        return []
    payload = {"query": "get_info", "hash": ioc}
    data = http_post(MALWAREBAZAAR_API, payload)
    if "_error" in data or data.get("query_status") not in ("ok", "hash_found"):
        return []
    attributions: list[dict] = []
    for item in data.get("data", []) or []:
        intelligence = item.get("intelligence", {}) or {}
        attributions.append(
            {
                "source": "MalwareBazaar",
                "actor": intelligence.get("clamav") or "unknown",
                "family": item.get("signature") or "unknown",
                "confidence": "high",
                "tags": item.get("tags") or [],
                "file_type": item.get("file_type", ""),
                "sha256": item.get("sha256_hash", ""),
            }
        )
    return attributions


def lookup(ioc: str) -> dict:
    ioc = ioc.strip()
    ioc_type = detect_ioc_type(ioc)
    attributions: list[dict] = []
    attributions.extend(_query_otx(ioc, ioc_type))
    time.sleep(0.3)
    attributions.extend(_query_threatfox(ioc, ioc_type))
    time.sleep(0.3)
    attributions.extend(_query_malwarebazaar(ioc, ioc_type))
    actors_found = list({a["actor"] for a in attributions if a.get("actor") and a["actor"] != "unknown"})
    return {
        "ioc": ioc,
        "ioc_type": ioc_type,
        "actors_found": actors_found,
        "attributions": attributions,
        "attribution_count": len(attributions),
        "summary": (f"{len(attributions)} attribution(s) found across {len(actors_found)} actor(s)." if attributions else "No attributions found."),
    }


def lookup_bulk(iocs: list[str]) -> dict:
    results: list[dict] = []
    all_actors: set[str] = set()
    for ioc in iocs:
        result = lookup(ioc)
        results.append(result)
        all_actors.update(result["actors_found"])
    total_attributions = sum(r["attribution_count"] for r in results)
    return {
        "iocs_queried": len(iocs),
        "actors_found": sorted(all_actors),
        "attributions": [a for r in results for a in r["attributions"]],
        "per_ioc": results,
        "total_attributions": total_attributions,
        "summary": f"Queried {len(iocs)} IOC(s). {total_attributions} attribution(s) across {len(all_actors)} actor(s).",
    }
