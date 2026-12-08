"""Raw HTTP message parser (request/response) - native."""
from __future__ import annotations

from email.parser import Parser
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def parse_http_message(raw: str) -> dict[str, Any]:
    text = raw.replace('\r\n', '\n')
    if '\n\n' in text:
        head, body = text.split('\n\n', 1)
    else:
        head, body = text, ''
    lines = head.split('\n')
    start = lines[0].strip() if lines else ''
    header_lines = lines[1:] if len(lines) > 1 else []
    msg = Parser().parsestr('\n'.join(header_lines))
    headers = {k.lower(): v for k, v in msg.items()}
    cookies = []
    if 'set-cookie' in headers:
        # Parser folds; re-parse raw for multiple Set-Cookie
        for line in header_lines:
            if line.lower().startswith('set-cookie:'):
                cookies.append(line.split(':', 1)[1].strip())
    content_length = None
    if 'content-length' in headers:
        try:
            content_length = int(headers['content-length'])
        except ValueError:
            content_length = None

    result: dict[str, Any] = {
        'start_line': start,
        'headers': headers,
        'body': body,
        'body_length': len(body.encode('utf-8', errors='replace')),
        'content_length_header': content_length,
    }

    parts = start.split(' ', 2)
    if start.upper().startswith('HTTP/'):
        result['type'] = 'response'
        result['version'] = parts[0] if parts else ''
        result['status'] = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else None
        result['reason'] = parts[2] if len(parts) > 2 else ''
    else:
        result['type'] = 'request'
        result['method'] = parts[0] if parts else ''
        result['path'] = parts[1] if len(parts) > 1 else ''
        result['version'] = parts[2] if len(parts) > 2 else ''
        result['host'] = headers.get('host')

    if cookies:
        result['set_cookies'] = cookies
    if 'cookie' in headers:
        result['cookies'] = [c.strip() for c in headers['cookie'].split(';') if c.strip()]

    return result


class HttpMessageParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="http_message_parse",
            description="Parse raw HTTP request/response message into structured fields",
            input_types=["path", "file", "raw"],
            category="web",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        raw = target
        p = Path(target).expanduser()
        if p.exists() and p.is_file():
            raw = p.read_text(encoding='utf-8', errors='replace')
        elif '--raw' in flags:
            raw = target
        res = parse_http_message(raw)
        return ToolResult(score=100 if res.get('start_line') else 0, flags=['http_message_parse'], data=res, report={'findings': [res]})


if __name__ == '__main__':  # pragma: no cover
    HttpMessageParse().main()
