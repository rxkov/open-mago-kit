#!/usr/bin/env python3
"""Lightweight web probe — status, title, server, security headers (stdlib).

Intended for alive-checks and triage on hosts. One request per URL, no
crawling, no retries. Emits JSON. Pass `--header` to add a custom header.
"""

from __future__ import annotations

import argparse
import json
import re
from typing import Any

from core.http.client import HTTPClient

TOOL = "web_probe"
TECHNIQUE = "T1595"
TACTIC = "Reconnaissance"

TIMEOUT_S = 15
SECURITY_HEADERS = [
    "strict-transport-security",
    "content-security-policy",
    "x-frame-options",
    "x-content-type-options",
    "referrer-policy",
    "permissions-policy",
    "access-control-allow-origin",
]


def probe(url: str, headers: dict[str, str] | None = None) -> dict[str, Any]:
    result: dict[str, Any] = {"url": url}
    response = HTTPClient(timeout=TIMEOUT_S, retries=0).request_raw(
        "GET", url, headers={"Accept": "text/html,application/json", **(headers or {})}
    )
    if response.status_code == 0:
        result["error"] = response.error
        return result

    result["status"] = response.status_code
    result["final_url"] = response.url or url
    result["server"] = response.headers.get("server")
    result["content_type"] = response.headers.get("content-type")
    result["headers"] = response.headers

    body = response.text[:300_000]
    match = re.search(r"<title[^>]*>(.*?)</title>", body, re.I | re.S)
    if match:
        result["title"] = re.sub(r"\s+", " ", match.group(1)).strip()[:200]
    if response.status_code >= 400:
        result["error_body_snippet"] = body[:500]

    present = [h for h in SECURITY_HEADERS if h in result["headers"]]
    missing = [h for h in SECURITY_HEADERS if h not in result["headers"]]
    result["security_headers_present"] = present
    result["security_headers_missing"] = missing
    return result


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="web_probe.py", description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--header", action="append", default=[], help="Extra header 'Name: value' (repeat)")
    args = parser.parse_args(argv)
    headers: dict[str, str] = {}
    for h in args.header:
        if ":" in h:
            k, v = h.split(":", 1)
            headers[k.strip()] = v.strip()
    print(json.dumps(probe(args.url, headers), ensure_ascii=False, default=str))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
