"""whois_history_core -- WHOIS history and registrant change detection."""

from recon.whois_core import (
    SECURITYTRAILS_KEY,
    assess_risk,
    detect_changes,
    get_securitytrails_history,
    get_whois_python,
)


def run_whois_history(domain):
    current = get_whois_python(domain)
    history = get_securitytrails_history(domain)
    changes = detect_changes(current, history)
    risk = assess_risk(current, changes)
    has_securitytrails = bool(SECURITYTRAILS_KEY)
    summary_parts = []
    if current.get("created"):
        summary_parts.append(f"Created {current['created']}")
    if current.get("expires"):
        summary_parts.append(f"Expires {current['expires']}")
    if current.get("registrar"):
        summary_parts.append(f"Registrar: {current['registrar']}")
    if changes:
        summary_parts.append(f"{len(changes)} historical changes detected")
    if not has_securitytrails:
        summary_parts.append("SecurityTrails key not set -- history unavailable")
    return {
        "domain": domain,
        "current_registrant": current.get("registrant_name") or current.get("registrant_org") or "",
        "current_registrar": current.get("registrar", ""),
        "created": current.get("created", ""),
        "updated": current.get("updated", ""),
        "expires": current.get("expires", ""),
        "status": current.get("status", []),
        "nameservers": current.get("nameservers", []),
        "registrant_org": current.get("registrant_org", ""),
        "registrant_country": current.get("registrant_country", ""),
        "historical_records": len(history),
        "historical_changes": changes,
        "risk_level": risk,
        "securitytrails_available": has_securitytrails,
        "summary": ". ".join(summary_parts) if summary_parts else f"WHOIS data for {domain}",
    }
