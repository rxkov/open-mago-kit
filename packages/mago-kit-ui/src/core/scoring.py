"""
Shared scoring rules for OSINT tools — dict dispatch, no if/elif.

Usage:
    score, flags = compute_threat_score(results)
"""

from collections.abc import Callable

# -- Scoring rules (dict dispatch) ---------------------------------------------

THREAT_RULES: dict[str, Callable[[dict], tuple[int, str]]] = {
    "greynoise_noise": lambda r: (40, "GreyNoise noise=true") if r.get("greynoise", {}).get("noise") else (0, ""),
    "shodan_vulns": lambda r: (
        (
            min(len(r.get("shodan", {}).get("vulns", [])) * 15, 60),
            f"CVEs: {r.get('shodan', {}).get('vulns', [])}",
        )
        if r.get("shodan", {}).get("vulns")
        else (0, "")
    ),
    "shodan_ports": lambda r: (5, f"Ports: {r.get('shodan', {}).get('ports', [])}") if r.get("shodan", {}).get("ports") else (0, ""),
    "otx_pulses": lambda r: (
        (
            min(r.get("otx_gen", {}).get("pulse_info", {}).get("count", 0) * 5, 30),
            f"OTX {r.get('otx_gen', {}).get('pulse_info', {}).get('count', 0)} pulses",
        )
        if r.get("otx_gen", {}).get("pulse_info", {}).get("count")
        else (0, "")
    ),
    "threatfox_iocs": lambda r: (
        (
            20,
            f"ThreatFox {len(r.get('threatfox', {}).get('data') or [])} IOCs",
        )
        if r.get("threatfox", {}).get("data")
        else (0, "")
    ),
    "urlhaus_urls": lambda r: (
        (
            20,
            f"URLhaus {len(r.get('urlhaus', {}).get('urls') or [])} URLs",
        )
        if r.get("urlhaus", {}).get("urls")
        else (0, "")
    ),
}


def compute_threat_score(
    results: dict,
    rules: dict[str, Callable[[dict], tuple[int, str]]] | None = None,
) -> tuple[int, list[str]]:
    """Apply all scoring rules, return (score, flags). Max 100."""
    active_rules = rules or THREAT_RULES
    scored = [rule(results) for rule in active_rules.values()]
    flags = [label for delta, label in scored if delta > 0]
    total = min(sum(delta for delta, _ in scored), 100)
    return total, flags
