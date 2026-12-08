#!/usr/bin/env python3
"""GitHub secrets dork scanner.

Searches GitHub code for credentials/secrets using the GitHub Code Search API.
Requires GITHUB_TOKEN env var or --token. Emits JSON lines.
"""

from __future__ import annotations

import argparse
import json
import os
import urllib.parse
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

BASE = "https://api.github.com"

DEFAULT_DORKS = [
    'filename:.env DB_PASSWORD',
    'filename:.npmrc _auth',
    'filename:id_rsa "PRIVATE KEY"',
    'filename:.dockercfg auth',
    'filename:credentials aws_access_key_id',
    'extension:pem private',
    'extension:sql password',
]


def _get(token: str, path: str, params: dict[str, str]) -> Any:
    query = urllib.parse.urlencode(params)
    url = f"{BASE}{path}?{query}"
    result = HTTPClient(timeout=30, user_agent="mago-kit-github-dork").request_raw(
        "GET",
        url,
        headers={
            "Accept": "application/vnd.github+json",
            "Authorization": f"Bearer {token}",
        },
    )
    if result.status_code == 0:
        raise RuntimeError(f"github request failed: {result.error}")
    if result.status_code >= 400:
        raise RuntimeError(f"github API error {result.status_code}: {result.text}")
    return json.loads(result.text)


def build_dorks(target: str) -> list[str]:
    t = target.strip()
    if not t:
        return list(DEFAULT_DORKS)
    # if user passed a full query, keep it
    if ":" in t or '"' in t:
        return [t]
    return [
        f'"{t}" filename:.env',
        f'"{t}" filename:config password',
        f'"{t}" extension:pem private',
        f'"{t}" filename:.npmrc _auth',
        f'"{t}" filename:credentials aws_access_key_id',
    ]


def run_dorks(target: str, token: str | None = None, per_page: int = 10) -> dict[str, Any]:
    token = token or os.environ.get("GITHUB_TOKEN")
    dorks = build_dorks(target)
    out: dict[str, Any] = {"target": target, "dorks": dorks, "executed": False, "results": [], "error": None}
    if not token:
        out["error"] = "missing_token"
        out["note"] = "Provide --token= or GITHUB_TOKEN to execute; dorks generated locally."
        return out
    results = []
    for dork in dorks[:5]:
        try:
            data = _get(token, "/search/code", {"q": dork, "per_page": str(per_page)})
            items = data.get("items", []) if isinstance(data, dict) else []
            for item in items:
                results.append({
                    "dork": dork,
                    "name": item.get("name"),
                    "path": item.get("path"),
                    "repository": ((item.get("repository") or {}).get("full_name")),
                    "url": item.get("html_url"),
                })
        except Exception as e:
            results.append({"dork": dork, "error": str(e)})
    out["executed"] = True
    out["results"] = results
    out["result_count"] = len(results)
    return out


def cmd_dork(token: str, query: str, per_page: int) -> None:
    data = _get(token, "/search/code", {"q": query, "per_page": str(per_page)})
    for item in data.get("items", []):
        print(json.dumps(item, default=str))


class GitHubDork(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="github_dork",
            description="Generate/execute GitHub code-search dorks for public code exposure (token required for live search)",
            input_types=["domain", "org", "keyword", "text"],
            category="osint",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        token = next((f.split("=", 1)[1] for f in flags if f.startswith("--token=")), None) or os.environ.get("GITHUB_TOKEN")
        per_page = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--per-page=")), "10"))
        res = run_dorks(target, token=token, per_page=per_page)
        score = min(len(res.get("results", [])) * 10, 100) if res.get("executed") else min(len(res.get("dorks", [])), 100)
        return ToolResult(score=score, flags=["github_dork"], data=res, report={"findings": res.get("results", []) or [{"dork": d} for d in res.get("dorks", [])]})


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="github-dork.py", description="GitHub secrets dork scanner"
    )
    parser.add_argument(
        "--token",
        default=os.environ.get("GITHUB_TOKEN"),
        help="GitHub token (env GITHUB_TOKEN)",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_dork = sub.add_parser("dork", help="run a GitHub code search dork")
    p_dork.add_argument("query", help="GitHub code search query (dork)")
    p_dork.add_argument("--per-page", type=int, default=30)
    p_dork.set_defaults(func=lambda a: cmd_dork(a.token, a.query, a.per_page))

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if not args.token:
        parser.error("GitHub token required (--token or GITHUB_TOKEN)")
    args.func(args)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
