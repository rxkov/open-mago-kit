"""passive_dns_history -- Passive DNS history logic."""

from core.http.client import fetch_json

SOURCE_TIMEOUT = 15


def fetch_otx_passive_dns(domain: str) -> list[dict]:
    """Query OTX AlienVault passive DNS (free, unauthenticated)."""
    data = fetch_json(
        f"https://otx.alienvault.com/api/v1/indicators/domain/{domain}/passive_dns",
        timeout=SOURCE_TIMEOUT,
    )
    if not isinstance(data, dict):
        return []
    records = []
    for entry in data.get("passive_dns", []):
        ip = entry.get("address", "")
        if not ip:
            continue
        records.append(
            {
                "ip": ip,
                "first_seen": _normalise_date(entry.get("first", "")),
                "last_seen": _normalise_date(entry.get("last", "")),
                "source": "otx",
            }
        )
    return records


def fetch_securitytrails_passive_dns(domain: str, api_key: str) -> list[dict]:
    """Query SecurityTrails passive DNS (requires API key)."""
    url = f"https://api.securitytrails.com/v1/history/{domain}/dns/a"
    data = fetch_json(url, headers={"APIKEY": api_key}, timeout=SOURCE_TIMEOUT)
    if not isinstance(data, dict):
        return []
    records = []
    for entry in data.get("records", []):
        first = _normalise_date(entry.get("first_seen", ""))
        last = _normalise_date(entry.get("last_seen", ""))
        for value_obj in entry.get("values", []):
            ip = value_obj.get("ip", "")
            if not ip:
                continue
            records.append(
                {
                    "ip": ip,
                    "first_seen": first,
                    "last_seen": last,
                    "source": "securitytrails",
                }
            )
    return records


def merge_records(all_records: list[dict]) -> list[dict]:
    """Merge records by (ip, source), keeping earliest first_seen and latest last_seen."""
    merged: dict[tuple[str, str], dict] = {}
    for rec in all_records:
        key = (rec["ip"], rec["source"])
        if key not in merged:
            merged[key] = dict(rec)
        else:
            existing = merged[key]
            if rec["first_seen"] and (not existing["first_seen"] or rec["first_seen"] < existing["first_seen"]):
                existing["first_seen"] = rec["first_seen"]
            if rec["last_seen"] and (not existing["last_seen"] or rec["last_seen"] > existing["last_seen"]):
                existing["last_seen"] = rec["last_seen"]
    result = list(merged.values())
    result.sort(key=lambda r: (r.get("last_seen") or "", r.get("first_seen") or ""), reverse=True)
    return result


def _normalise_date(value: str) -> str:
    if not value:
        return ""
    return value[:10]
