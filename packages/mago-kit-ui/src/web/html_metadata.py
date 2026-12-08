"""Native HTML metadata parser CLI tool."""
from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


class _MetaParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.title_parts: list[str] = []
        self._in_title = False
        self.meta: list[dict[str, str]] = []
        self.links: list[dict[str, str]] = []
        self.scripts: list[dict[str, str]] = []
        self.headings: list[dict[str, str]] = []
        self.forms: list[dict[str, str]] = []
        self._in_heading: str | None = None
        self._heading_parts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        a = {k.lower(): (v or '') for k, v in attrs}
        t = tag.lower()
        if t == 'title':
            self._in_title = True
        elif t == 'meta':
            self.meta.append({k: v for k, v in a.items() if k in {'name', 'property', 'content', 'charset', 'http-equiv'}})
        elif t == 'link':
            self.links.append({k: v for k, v in a.items() if k in {'rel', 'href', 'type', 'as'}})
        elif t == 'script':
            self.scripts.append({k: v for k, v in a.items() if k in {'src', 'type', 'async', 'defer'}})
        elif t in {'h1', 'h2', 'h3'}:
            self._in_heading = t
            self._heading_parts = []
        elif t == 'form':
            self.forms.append({k: v for k, v in a.items() if k in {'action', 'method', 'id', 'name'}})

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t == 'title':
            self._in_title = False
        if self._in_heading and t == self._in_heading:
            text = ' '.join(''.join(self._heading_parts).split()).strip()
            if text:
                self.headings.append({'tag': self._in_heading, 'text': text[:200]})
            self._in_heading = None
            self._heading_parts = []

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self.title_parts.append(data)
        if self._in_heading:
            self._heading_parts.append(data)


def parse_html_metadata(html: str) -> dict[str, Any]:
    parser = _MetaParser()
    parser.feed(html or '')
    parser.close()
    title = ' '.join(''.join(parser.title_parts).split()).strip()
    return {
        'title': title,
        'meta': parser.meta[:50],
        'meta_count': len(parser.meta),
        'links': parser.links[:50],
        'link_count': len(parser.links),
        'scripts': parser.scripts[:50],
        'script_count': len(parser.scripts),
        'external_scripts': [s['src'] for s in parser.scripts if s.get('src')][:50],
        'headings': parser.headings[:30],
        'forms': parser.forms[:30],
        'form_count': len(parser.forms),
    }


class HtmlMetadata(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="html_metadata",
            description="Parse HTML metadata (title, meta tags, links, scripts, headings, forms)",
            input_types=["path", "file", "html", "url"],
            category="web",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        html = target
        p = Path(target).expanduser()
        if p.exists() and p.is_file():
            html = p.read_text(encoding='utf-8', errors='replace')
        res = parse_html_metadata(html)
        return ToolResult(score=100, flags=['html_metadata'], data=res, report={'findings': [res]})


if __name__ == '__main__':  # pragma: no cover
    HtmlMetadata().main()
