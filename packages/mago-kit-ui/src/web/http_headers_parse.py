"""Native HTTP headers parser (raw header block -> structured map/findings)."""
from __future__ import annotations

from email.parser import Parser
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

SECURITY_HEADERS = [
    "content-security-policy",
    "strict-transport-security",
    "x-frame-options",
    "x-content-type-options",
    "referrer-policy",
    "permissions-policy",
]


def parse_http_headers(raw: str) -> dict[str, Any]:
    text = (raw or "").replace("\r\n", "\n").strip()
    # drop start line if present
    lines = text.split("\n")
    start_line = ""
    if lines and ("HTTP/" in lines[0].upper() or (" " in lines[0] and lines[0].split(" ", 1)[0].isupper())):
        start_line = lines[0].strip()
        lines = lines[1:]
    msg = Parser().parsestr("\n".join(lines))
    headers = {k.lower(): v for k, v in msg.items()}
    missing_security = [h for h in SECURITY_HEADERS if h not in headers]
    cookies = [line.split(":", 1)[1].strip() for line in lines if line.lower().startswith("set-cookie:")]
    return {
        "start_line": start_line or None,
        "headers": headers,
        "header_count": len(headers),
        "missing_security_headers": missing_security,
        "set_cookies": cookies,
        "content_type": headers.get("content-type"),
        "server": headers.get("server"),
    }


class HttpHeadersParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="http_headers_parse",
            description="Parse raw HTTP header block into structured fields and security-header gaps",
            input_types=["path", "file", "text"],
            category="web",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        raw = target
        p = Path(target).expanduser()
        if p.exists() and p.is_file():
            raw = p.read_text(encoding="utf-8", errors="replace")
        res = parse_http_headers(raw)
        return ToolResult(score=100, flags=["http_headers_parse"], data=res, report={"findings": [{"missing_security_headers": res["missing_security_headers"]}]})


if __name__ == "__main__":  # pragma: no cover
    HttpHeadersParse().main()
