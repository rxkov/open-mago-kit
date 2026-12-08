"""
whois_osint_logic — WHOIS/RDAP lookup (logic).
"""

from concurrent.futures import ThreadPoolExecutor, as_completed
from concurrent.futures import TimeoutError as FuturesTimeout

from core.http.client import fetch_json

GLOBAL_TIMEOUT = 30


def _tld_rdap_url(target: str) -> str:
    tld = target.rsplit(".", 1)[-1].lower()
    tld_map = {
        "com": f"https://rdap.verisign.com/com/v1/domain/{target}",
        "net": f"https://rdap.verisign.com/net/v1/domain/{target}",
        "org": f"https://rdap.publicinterestregistry.org/rdap/domain/{target}",
        "io": f"https://rdap.nic.io/domain/{target}",
        "be": f"https://rdap.dns.be/domain/{target}",
    }
    return tld_map.get(tld, f"https://rdap.org/domain/{target}")


def rdap_sources(target: str, is_ip: bool) -> dict[str, callable]:
    if is_ip:
        return {
            "rdap_main": lambda: fetch_json(f"https://rdap.org/ip/{target}"),
            "rdap_br": lambda: fetch_json(f"https://rdap.registro.br/ip/{target}"),
            "rdap_arin": lambda: fetch_json(f"https://rdap.arin.net/registry/ip/{target}"),
            "ripe": lambda: fetch_json(f"https://stat.ripe.net/data/network-info/data.json?resource={target}"),
        }
    return {
        "rdap_main": lambda: fetch_json(_tld_rdap_url(target)),
        "rdap_fallback": lambda: fetch_json(f"https://rdap.org/domain/{target}"),
    }


def extract_events(data: dict) -> dict[str, str]:
    return {ev.get("eventAction", ""): ev.get("eventDate", "")[:10] for ev in data.get("events", []) if ev.get("eventAction") and ev.get("eventDate")}


def extract_nameservers(data: dict) -> list[str]:
    return [n.get("ldhName", "").lower() for n in data.get("nameservers", []) if n.get("ldhName")]


def extract_entities(data: dict) -> list[dict]:
    extracted = []
    for entity in data.get("entities", []):
        roles = entity.get("roles", [])
        vcard = entity.get("vcardArray", [])
        info = {"roles": roles, "name": "", "org": "", "country": "", "email": ""}
        if isinstance(vcard, list) and len(vcard) > 1:
            vcard_fields = {"fn": "name", "org": "org", "email": "email"}
            for field in vcard[1]:
                if not isinstance(field, list) or len(field) < 4:
                    continue
                label = field[0]
                value = field[3]
                if label in vcard_fields:
                    val = value[0] if isinstance(value, list) else str(value)
                    info[vcard_fields[label]] = val
                elif label == "adr" and isinstance(value, list) and len(value) >= 7:
                    info["country"] = str(value[6]) if value[6] else ""
        extracted.append(info)
    return extracted


def find_registrant(entities: list[dict]) -> dict:
    registrar = ""
    name = org = country = ""
    for e in entities:
        if "registrar" in e["roles"]:
            registrar = e.get("org") or e.get("name") or ""
        if "registrant" in e["roles"] or "technical" in e["roles"]:
            name = name or e.get("name", "")
            org = org or e.get("org", "")
            country = country or e.get("country", "")
    return {"registrar": registrar, "name": name, "org": org, "country": country}


def fetch_all(target: str, is_ip: bool) -> dict[str, dict]:
    sources = rdap_sources(target, is_ip)
    raw: dict[str, dict] = {k: {} for k in sources}
    with ThreadPoolExecutor(max_workers=len(sources)) as pool:
        futures = {pool.submit(fn): name for name, fn in sources.items()}
        try:
            for fut in as_completed(futures, timeout=GLOBAL_TIMEOUT):
                name = futures[fut]
                try:
                    raw[name] = fut.result()
                except Exception:
                    raw[name] = {}
        except FuturesTimeout:
            pass
    return raw
