"""HTML form extraction (Photon/Recon-ng/web recon subset, native).

Extracts forms, actions, methods, and inputs from HTML. Stdlib parser.
"""
from __future__ import annotations

from collections.abc import Callable
from html.parser import HTMLParser
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]


class _FormParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.forms: list[dict[str, Any]] = []
        self._cur: dict[str, Any] | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag.lower() == "form":
            self._cur = {"action": a.get("action", ""), "method": (a.get("method", "get") or "get").upper(), "inputs": [], "id": a.get("id"), "name": a.get("name")}
        elif tag.lower() in {"input", "textarea", "select", "button"} and self._cur is not None:
            self._cur["inputs"].append({
                "tag": tag.lower(),
                "type": a.get("type", "text" if tag.lower() == "input" else tag.lower()),
                "name": a.get("name"),
                "id": a.get("id"),
                "value": a.get("value"),
                "placeholder": a.get("placeholder"),
            })

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "form" and self._cur is not None:
            self.forms.append(self._cur)
            self._cur = None


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def extract_forms(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    html = ""
    source = target
    p = Path(target)
    if p.exists() and p.is_file():
        html = p.read_text(encoding="utf-8", errors="ignore")
        source = str(p)
    elif target.startswith(("http://", "https://")):
        fetch = fetch or _default_fetch
        r = fetch(target, timeout=10)
        html = getattr(r, "text", "") or ""
    else:
        # treat as raw html
        html = target
    parser = _FormParser()
    parser.feed(html)
    parser.close()
    return {"source": source, "forms": parser.forms, "count": len(parser.forms)}


class FormExtract(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="form_extract", description="Extract HTML forms/actions/methods/inputs (web recon subset)", input_types=["url", "file", "html"], category="web", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = extract_forms(target)
        return ToolResult(score=min(res["count"] * 20, 100), flags=["form_extract"], data=res, report={"findings": res["forms"]})


if __name__ == "__main__":  # pragma: no cover
    FormExtract().main()
