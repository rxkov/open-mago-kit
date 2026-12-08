"""whois_history_core -- WHOIS history and registrant change detection logic."""

import os
from datetime import UTC, datetime
from urllib.parse import quote

from core.http.client import fetch_json

TIMEOUT = 15
SECURITYTRAILS_KEY = os.environ.get("SECURITYTRAILS_API_KEY", "")


def get_whois_python(domain):
    try:
        import whois  # type: ignore
    except ImportError:
        whois = None  # type: ignore
    try:
        if whois is None:
            raise ImportError("python-whois is required for WHOIS lookups. Install with: pip install mago-kit[whois]")
        w = whois.whois(domain)
        if w is None:
            return {}

        def _d(v):
            if isinstance(v, list):
                v = v[0]
            return v.strftime("%Y-%m-%d") if isinstance(v, datetime) else (str(v)[:10] if v else "")

        def _l(v):
            if v is None:
                return []
            return [str(x).lower() for x in v] if isinstance(v, list) else [str(v).lower()]

        return {
            "registrar": str(w.registrar or ""),
            "registrant_name": str(w.name or ""),
            "registrant_org": str(w.org or ""),
            "registrant_email": str(w.emails[0] if isinstance(w.emails, list) and w.emails else (w.emails or "")),
            "registrant_country": str(w.country or ""),
            "created": _d(w.creation_date),
            "updated": _d(w.updated_date),
            "expires": _d(w.expiration_date),
            "status": _l(w.status),
            "nameservers": _l(w.name_servers),
        }
    except (ImportError, Exception):
        return _get_whois_rdap(domain)


def _get_whois_rdap(domain):
    data = fetch_json(f"https://rdap.org/domain/{quote(domain, safe='')}", timeout=TIMEOUT)
    if not data:
        return {}
    events = {ev.get("eventAction", ""): ev.get("eventDate", "")[:10] for ev in data.get("events", []) if ev.get("eventAction") and ev.get("eventDate")}
    nameservers = [ns.get("ldhName", "").lower() for ns in data.get("nameservers", []) if ns.get("ldhName")]
    registrar = reg_name = reg_org = reg_email = reg_country = ""
    for entity in data.get("entities", []):
        roles, vcard = entity.get("roles", []), entity.get("vcardArray", [])
        if not (isinstance(vcard, list) and len(vcard) > 1):
            continue
        for f in vcard[1]:
            if not isinstance(f, list) or len(f) < 4:
                continue
            label, value = f[0], f[3]
            if label == "fn" and "registrar" in roles:
                registrar = str(value)
            elif label == "fn" and "registrant" in roles:
                reg_name = str(value)
            elif label == "org":
                reg_org = str(value) if isinstance(value, str) else (value[0] if isinstance(value, list) else "")
            elif label == "email":
                reg_email = str(value)
            elif label == "adr" and isinstance(value, list) and len(value) >= 7:
                reg_country = str(value[6])
    return {
        "registrar": registrar,
        "registrant_name": reg_name,
        "registrant_org": reg_org,
        "registrant_email": reg_email,
        "registrant_country": reg_country,
        "created": events.get("registration", events.get("created", "")),
        "updated": events.get("last changed", ""),
        "expires": events.get("expiration", events.get("expiry", "")),
        "status": data.get("status", []),
        "nameservers": nameservers,
    }


def get_securitytrails_history(domain):
    if not SECURITYTRAILS_KEY:
        return []
    data = fetch_json(
        f"https://api.securitytrails.com/v1/history/{quote(domain, safe='')}/whois",
        headers={"apikey": SECURITYTRAILS_KEY},
        timeout=TIMEOUT,
    )
    records = []
    for item in data.get("result", {}).get("items") or []:
        c = (item.get("contacts") or [{}])[0]
        records.append(
            {
                "date": item.get("date", ""),
                "registrar": item.get("registrar", ""),
                "registrant_name": c.get("name", ""),
                "registrant_org": c.get("organization", ""),
                "nameservers": item.get("nameServers", []),
            }
        )
    return records


def detect_changes(current, history):
    if not history:
        return []
    changes, prev = [], history[0]
    for field, label in [
        ("registrant_name", "Registrant name changed"),
        ("registrant_org", "Registrant organization changed"),
        ("registrar", "Registrar changed"),
    ]:
        cv, pv = (current.get(field) or "").strip(), (prev.get(field) or "").strip()
        if cv and pv and cv.lower() != pv.lower():
            changes.append({"type": field, "description": label, "from": pv, "to": cv, "date": prev.get("date", "")})
    cns = {ns.lower() for ns in (current.get("nameservers") or [])}
    pns = {ns.lower() for ns in (prev.get("nameservers") or [])}
    if cns and pns and cns != pns:
        added, removed = sorted(cns - pns), sorted(pns - cns)
        if added or removed:
            changes.append({"type": "nameservers", "description": "Nameservers changed", "added": added, "removed": removed, "date": prev.get("date", "")})
    return changes


def assess_risk(current, changes):
    if any(c["type"] in ("registrant_name", "registrant_org") for c in changes):
        return "HIGH"
    if any(c["type"] == "nameservers" for c in changes):
        return "MEDIUM"
    expires = current.get("expires", "")
    if expires:
        try:
            days = (datetime.strptime(expires[:10], "%Y-%m-%d").replace(tzinfo=UTC) - datetime.now(UTC)).days
            if days < 30:
                return "HIGH"
            if days < 90:
                return "MEDIUM"
        except Exception:
            pass
    return "MEDIUM" if changes else "LOW"
