"""Single-page web intel extraction (Photon/crawler-inspired subset, native).

Extracts links, emails, forms, scripts, meta tags, and comments from HTML.
"""
from __future__ import annotations

import contextlib
import re
from collections.abc import Callable
from html.parser import HTMLParser
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from web.url_extract import extract_urls

FetchFn = Callable[..., Any]
EMAIL_RE = re.compile(r"\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b")


class _PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links: list[dict[str, str]] = []
        self.scripts: list[dict[str, str]] = []
        self.forms: list[dict[str, Any]] = []
        self.meta: list[dict[str, str]] = []
        self.comments: list[str] = []
        self._form: dict[str, Any] | None = None

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "a" and a.get("href"):
            self.links.append({"href": a["href"], "text": ""})
        if tag in {"script", "link", "img", "iframe", "source"}:
            src = a.get("src") or a.get("href")
            if src:
                self.scripts.append({"tag": tag, "src": src, "type": a.get("type", "")})
        if tag == "meta":
            self.meta.append({k: v for k, v in a.items() if k in {"name", "property", "content", "charset"}})
        if tag == "form":
            self._form = {"action": a.get("action", ""), "method": a.get("method", "get").upper(), "inputs": []}
            self.forms.append(self._form)
        if tag in {"input", "textarea", "select"} and self._form is not None:
            self._form["inputs"].append({k: a.get(k, "") for k in ["name", "type", "value"]})

    def handle_endtag(self, tag):
        if tag == "form":
            self._form = None

    def handle_comment(self, data):
        d = data.strip()
        if d:
            self.comments.append(d[:300])


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def extract_page(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = None
    html = ""
    p = Path(target)
    if p.exists() and p.is_file():
        html = p.read_text(encoding="utf-8", errors="ignore")
        base = str(p)
    else:
        url = target if target.startswith(("http://", "https://")) else "https://" + target
        base = url
        r = fetch(url, timeout=10)
        html = getattr(r, "text", "") or ""

    parser = _PageParser()
    with contextlib.suppress(Exception):
        parser.feed(html)

    urls = extract_urls(html, base=base if base and base.startswith("http") else None)
    emails = sorted(set(EMAIL_RE.findall(html)))
    return {
        "target": base,
        "urls": urls.get("urls", []),
        "url_count": urls.get("count", 0),
        "emails": emails,
        "email_count": len(emails),
        "forms": parser.forms,
        "scripts": parser.scripts,
        "meta": parser.meta,
        "comments": parser.comments[:50],
        "counts": {
            "urls": urls.get("count", 0),
            "emails": len(emails),
            "forms": len(parser.forms),
            "scripts": len(parser.scripts),
            "meta": len(parser.meta),
            "comments": len(parser.comments[:50]),
        },
    }


class PageExtract(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="page_extract", description="Extract links/emails/forms/scripts/meta/comments from HTML (Photon-inspired subset)", input_types=["url", "domain", "file", "text"], category="web", mode="passive", credit_cost=8)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = extract_page(target)
        score = min(res["counts"]["urls"] + res["counts"]["emails"] * 5 + res["counts"]["forms"] * 3, 100)
        return ToolResult(score=score, flags=["page_extract"], data=res, report={"findings": [{"type": "email", "value": e} for e in res["emails"][:100]]})


if __name__ == "__main__":  # pragma: no cover
    PageExtract().main()
