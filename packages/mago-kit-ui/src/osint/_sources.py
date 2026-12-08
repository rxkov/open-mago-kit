"""Dark web source-specific searches — ahmia, intelx, HIBP."""

import contextlib
import os
import re
from urllib import parse

from core.http.client import fetch_json_detailed, fetch_text


def ahmia_search(target):
    query = parse.quote(target)
    url = f"https://ahmia.fi/search/?q={query}"
    html = fetch_text(url, headers={"Accept": "text/html,application/xhtml+xml"})
    if not html:
        return {"error": "unreachable", "mentions_found": 0, "sources": []}
    count_match = re.search(r"About\s+([\d,]+)\s+result", html, re.IGNORECASE)
    mentions_found = 0
    if count_match:
        with contextlib.suppress(ValueError):
            mentions_found = int(count_match.group(1).replace(",", ""))
    sources = []
    result_blocks = re.findall(r'<li[^>]*class="[^"]*result[^"]*"[^>]*>(.*?)</li>', html, re.DOTALL | re.IGNORECASE)
    for block in result_blocks[:10]:
        title_m = re.search(r"<h4[^>]*>(.*?)</h4>", block, re.DOTALL | re.IGNORECASE)
        url_m = re.search(r'href="(http[^"]+)"', block, re.IGNORECASE)
        desc_m = re.search(r"<p[^>]*>(.*?)</p>", block, re.DOTALL | re.IGNORECASE)
        title = re.sub(r"<[^>]+>", "", title_m.group(1)).strip() if title_m else ""
        src_url = url_m.group(1).strip() if url_m else ""
        snippet = re.sub(r"<[^>]+>", "", desc_m.group(1)).strip()[:200] if desc_m else ""
        if title or src_url:
            sources.append({"source": "ahmia.fi", "url": src_url, "title": title, "snippet": snippet, "date": ""})
    if not sources and mentions_found > 0:
        sources.append({"source": "ahmia.fi", "url": url, "title": f"Ahmia results for '{target}'", "snippet": f"{mentions_found} results found", "date": ""})
    return {"mentions_found": mentions_found, "sources": sources}


def intelx_search(target):
    api_key = os.environ.get("INTELX_API_KEY", "")
    if not api_key:
        return {"skipped": True, "reason": "INTELX_API_KEY not set", "sources": []}
    base = "https://2.intelx.io"
    headers = {"x-key": api_key}
    search_resp = fetch_json_detailed(
        f"{base}/intelligent/search",
        method="POST",
        data={
            "term": target,
            "buckets": [],
            "lookuplevel": 0,
            "maxresults": 20,
            "timeout": 10,
            "datefrom": "",
            "dateto": "",
            "sort": 4,
            "media": 0,
            "terminate": [],
        },
        headers=headers,
        timeout=15,
    )
    if not isinstance(search_resp, dict) or search_resp.get("_error"):
        return {"error": search_resp.get("_error", "request failed") if isinstance(search_resp, dict) else "request failed", "sources": []}
    search_id = search_resp.get("id", "")
    if not search_id:
        return {"error": "no search id returned", "sources": []}
    result_data = fetch_json_detailed(
        f"{base}/intelligent/search/result?id={search_id}&limit=10&offset=0", headers=headers
    )
    records = result_data.get("records") or [] if isinstance(result_data, dict) else []
    sources = []
    for rec in records[:10]:
        sources.append(
            {
                "source": "intelx.io",
                "url": rec.get("storageid", ""),
                "title": rec.get("name", ""),
                "snippet": rec.get("description", "")[:200],
                "date": rec.get("date", ""),
            }
        )
    return {"mentions_found": len(records), "sources": sources}


def hibp_check(target):
    if "@" not in target:
        return {"skipped": True, "reason": "target is not an email", "breach_count": 0, "breaches": []}
    api_key = os.environ.get("HIBP_API_KEY", "")
    if not api_key:
        return {"skipped": True, "reason": "HIBP_API_KEY not set", "breach_count": 0, "breaches": []}
    headers = {"hibp-api-key": api_key, "User-Agent": "osint-toolkit/1.0"}
    data = fetch_json_detailed(
        f"https://haveibeenpwned.com/api/v3/breachedaccount/{parse.quote(target)}?truncateResponse=false",
        headers=headers,
    )
    if isinstance(data, dict) and data.get("_status") == 404:
        return {"breach_count": 0, "breaches": [], "clean": True}
    if isinstance(data, dict) and "_error" in data:
        return {"error": data["_error"], "breach_count": 0, "breaches": []}
    if not isinstance(data, list):
        return {"breach_count": 0, "breaches": [], "raw": data}
    breaches = [
        {
            "name": b.get("Name", ""),
            "domain": b.get("Domain", ""),
            "breach_date": b.get("BreachDate", ""),
            "pwn_count": b.get("PwnCount", 0),
            "data_classes": b.get("DataClasses", []),
            "is_verified": b.get("IsVerified", False),
            "is_sensitive": b.get("IsSensitive", False),
        }
        for b in data[:20]
    ]
    return {"breach_count": len(data), "breaches": breaches, "clean": len(data) == 0}
