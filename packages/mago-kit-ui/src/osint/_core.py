"""
osint — Google camera dork helpers.
"""

from datetime import UTC, datetime
from urllib import parse

from core.http.client import fetch_text
from osint._dorks import CAMERA_DORKS


def build_dork_url(dork, target=None, engine="duckduckgo"):
    """Build search URL for a dork query."""
    query = dork
    if target:
        query = f"{dork} site:{target}" if "." in target and not target.replace(".", "").isdigit() else f'{dork} "{target}"'

    if engine == "duckduckgo":
        return f"https://duckduckgo.com/?q={parse.quote(query)}"
    if engine == "google":
        return f"https://www.google.com/search?q={parse.quote(query)}"
    return query


def generate_dork_report(target, manufacturers=None):
    """Generate dork queries for a target."""
    results = []

    filter_mfrs = [m.lower() for m in manufacturers] if manufacturers else list(CAMERA_DORKS.keys())

    for mfr_key in filter_mfrs:
        if mfr_key not in CAMERA_DORKS:
            continue
        mfr = CAMERA_DORKS[mfr_key]
        for dork in mfr["dorks"]:
            results.append(
                {
                    "manufacturer": mfr["manufacturer"],
                    "manufacturer_key": mfr_key,
                    "dork": dork,
                    "google_url": build_dork_url(dork, target, "google"),
                    "duckduckgo_url": build_dork_url(dork, target, "duckduckgo"),
                    "target_scoped": bool(target),
                }
            )

    return results


def try_duckduckgo_search(query, max_results=5):
    """Try DuckDuckGo Lite for basic results (no API needed)."""
    results = []
    url = f"https://lite.duckduckgo.com/lite/?q={parse.quote(query)}"
    html = fetch_text(url, timeout=15, user_agent="osint-toolkit/1.0")
    if not html:
        return results
    import re

    links = re.findall(r'<a[^>]+rel="nofollow"[^>]+href="([^"]+)"', html)
    for link in links[:max_results]:
        if link.startswith(("http://", "https://")) and "duckduckgo" not in link:
            results.append(link)
    return results


def print_report(dorks, target):
    """Print human-readable report."""
    ts = datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")

    print(f"\n{'=' * 60}")
    print("SPY — GOOGLE CAMERA DORKS REPORT")
    print(f"{'=' * 60}")
    print(f"Target:  {target or 'global (no target)'}")
    print(f"Date:    {ts}")
    print(f"Dorks:   {len(dorks)} queries generated")
    print(f"{'=' * 60}")

    print()

    by_mfr = {}
    for d in dorks:
        by_mfr.setdefault(d["manufacturer"], []).append(d)

    for mfr, dork_list in by_mfr.items():
        print(f"\n## {mfr} ({len(dork_list)} dorks)")
        for d in dork_list:
            print(f"  Dork: {d['dork']}")
            print(f"  DDG:  {d['duckduckgo_url']}")
            print()
