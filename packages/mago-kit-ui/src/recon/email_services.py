#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/recon/email_services.py

Repository documentation for the Open MAGO Kit codebase.
"""

import hashlib
import socket
from urllib import parse

from core.dns import resolve as dns_resolve
from core.http.client import fetch_json_detailed

_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36"


def _http_get(url: str, headers: dict | None = None) -> dict | list:
    """Direct HTTP GET without proxy (EmailRep/GitHub block Tor)."""
    request_headers = {"Accept": "application/json"}
    if headers:
        request_headers.update(headers)
    return fetch_json_detailed(
        url,
        timeout=10,
        proxy="",
        user_agent=_UA,
        headers=request_headers,
    )


def emailrep_check(email: str) -> dict:
    data = _http_get(f"https://emailrep.io/{parse.quote(email)}")
    if "_error" in data or "_status" in data:
        return {"error": data.get("_error", "unavailable")}
    details = data.get("details", {})
    return {
        "reputation": data.get("reputation", "unknown"),
        "suspicious": data.get("suspicious", False),
        "references": data.get("references", 0),
        "profiles": details.get("profiles", []),
        "blacklisted": details.get("blacklisted", False),
        "malicious": details.get("malicious_activity", False),
        "data_breach": details.get("data_breach", False),
        "spam": details.get("spam", False),
        "first_seen": details.get("first_seen", ""),
        "last_seen": details.get("last_seen", ""),
    }


def gravatar_check(email: str) -> dict:
    h = hashlib.md5(email.strip().lower().encode()).hexdigest()
    avatar_url = f"https://www.gravatar.com/avatar/{h}?d=404"
    data = _http_get(f"https://www.gravatar.com/{h}.json")
    result: dict = {"hash": h, "avatar_url": avatar_url, "found": False}
    if "_status" not in data and "entry" in data:
        entry = data["entry"][0] if data["entry"] else {}
        result["found"] = True
        result["display_name"] = entry.get("displayName", "")
        result["profile_url"] = entry.get("profileUrl", "")
        result["accounts"] = [a.get("url", "") for a in entry.get("accounts", [])]
    return result


def github_search(email: str) -> dict:
    enc = parse.quote(email)
    result: dict = {}
    commits_data = _http_get(
        f"https://api.github.com/search/commits?q=author-email%3A{enc}&per_page=5",
        headers={"Accept": "application/vnd.github.cloak-preview+json"},
    )
    if isinstance(commits_data, dict) and "items" in commits_data:
        result["total_commits"] = commits_data.get("total_count", 0)
        result["commits"] = [
            {
                "repo": c.get("repository", {}).get("full_name", ""),
                "message": c.get("commit", {}).get("message", "")[:80],
                "date": c.get("commit", {}).get("author", {}).get("date", ""),
            }
            for c in commits_data["items"][:3]
        ]
    users_data = _http_get(f"https://api.github.com/search/users?q={enc}+in:email&per_page=3")
    if isinstance(users_data, dict) and "items" in users_data:
        result["users"] = [{"login": u.get("login"), "url": u.get("html_url")} for u in users_data["items"]]
    return result


def domain_mx_lookup(domain: str) -> dict:
    """Resolve MX records for the email domain."""
    result: dict = {"domain": domain, "mx_records": [], "mx_ips": []}
    try:  # alchemy-exempt: DNS resolver boundary
        dns_result = dns_resolve(domain, "MX")
        if dns_result.error:
            result["error"] = dns_result.error
            return result
        mx_hosts = [r.get("value", "").rstrip(".") for r in sorted(dns_result.records, key=lambda r: r.get("preference", 0)) if r.get("value")]
        result["mx_records"] = mx_hosts[:3]
        for mx_host in result["mx_records"][:2]:
            try:  # alchemy-exempt: socket boundary
                ip = socket.gethostbyname(mx_host)
                result["mx_ips"].append({"host": mx_host, "ip": ip})
            except Exception:
                pass
    except Exception as e:
        result["error"] = str(e)
    return result
