"""Open directory listing detection (web misconfig, passive)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
SIGNS = ["index of /", "directory listing for", "<title>index of", "autoindex on", "[to parent directory]", "name=\"description\" content=\"directory listing"]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def check_dir_listing(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    r = fetch(url, timeout=10)
    body = (getattr(r, "text", "") or "").lower()
    status = int(getattr(r, "status_code", 0) or 0)
    matched = [s for s in SIGNS if s in body]
    found = status == 200 and bool(matched)
    return {"target": url, "status": status, "found": found, "matched_signs": matched, "severity": "medium" if found else "info"}


class DirListing(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="dir_listing", description="Detect open directory listing (passive web misconfig check)", input_types=["url"], category="web", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = check_dir_listing(target)
        return ToolResult(score=100 if res["found"] else 0, flags=["dir_listing"], data=res, report={"findings": [res] if res["found"] else []})


if __name__ == "__main__":  # pragma: no cover
    DirListing().main()
