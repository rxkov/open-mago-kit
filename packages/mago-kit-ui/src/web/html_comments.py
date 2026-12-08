"""HTML comment extraction (passive web recon/info disclosure)."""
from __future__ import annotations

import re
from collections.abc import Callable
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
COMMENT_RE = re.compile(r"<!--(.*?)-->", re.DOTALL)
INTERESTING = re.compile(r"(?i)\b(todo|fixme|bug|hack|password|secret|token|api[_-]?key|admin|debug|staging|internal|version|sql|select|insert)\b")


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def extract_comments(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    source = target
    text = ""
    p = Path(target)
    if p.exists() and p.is_file():
        text = p.read_text(encoding="utf-8", errors="ignore")
        source = str(p)
    elif target.startswith(("http://", "https://")):
        fetch = fetch or _default_fetch
        r = fetch(target, timeout=10)
        text = getattr(r, "text", "") or ""
        source = target
    else:
        # treat as raw HTML
        if not target.startswith(("http://", "https://")) and "<" in target:
            text = target
        else:
            fetch = fetch or _default_fetch
            url = "https://" + target
            r = fetch(url, timeout=10)
            text = getattr(r, "text", "") or ""
            source = str(getattr(r, "url", url) or url)

    comments = []
    for m in COMMENT_RE.finditer(text):
        body = m.group(1).strip()
        if not body:
            continue
        comments.append({
            "comment": body[:500],
            "length": len(body),
            "interesting": bool(INTERESTING.search(body)),
        })
    # dedupe by comment text
    seen = set()
    deduped = []
    for c in comments:
        k = c["comment"]
        if k in seen:
            continue
        seen.add(k)
        deduped.append(c)
    interesting = [c for c in deduped if c["interesting"]]
    return {
        "source": source,
        "comments": deduped,
        "count": len(deduped),
        "interesting_count": len(interesting),
        "findings": [{"severity": "info", "title": "Interesting HTML comment", "detail": c["comment"][:200]} for c in interesting],
    }


class HTMLComments(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="html_comments",
            description="Extract HTML comments and flag interesting info-disclosure markers (passive)",
            input_types=["url", "domain", "file", "html"],
            category="web",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = extract_comments(target)
        return ToolResult(score=min(res["interesting_count"] * 20, 100), flags=["html_comments"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    HTMLComments().main()
