"""Native file type detection (python-magic-inspired subset, no libmagic dep)."""
from __future__ import annotations

from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

MAGICS: list[tuple[bytes, str, str]] = [
    (b"\x89PNG\r\n\x1a\n", "image/png", "png"),
    (b"\xff\xd8\xff", "image/jpeg", "jpeg"),
    (b"GIF87a", "image/gif", "gif"),
    (b"GIF89a", "image/gif", "gif"),
    (b"%PDF-", "application/pdf", "pdf"),
    (b"PK\x03\x04", "application/zip", "zip"),
    (b"\x1f\x8b", "application/gzip", "gzip"),
    (b"Rar!\x1a\x07", "application/x-rar", "rar"),
    (b"\x7fELF", "application/x-elf", "elf"),
    (b"MZ", "application/x-dosexec", "pe"),
    (b"\xca\xfe\xba\xbe", "application/x-mach-binary", "mach-o"),
    (b"\xfe\xed\xfa\xcf", "application/x-mach-binary", "mach-o"),
    (b"\xcf\xfa\xed\xfe", "application/x-mach-binary", "mach-o"),
    (b"\xd4\xc3\xb2\xa1", "application/vnd.tcpdump.pcap", "pcap"),
    (b"\xa1\xb2\xc3\xd4", "application/vnd.tcpdump.pcap", "pcap"),
    (b"SQLite format 3\x00", "application/vnd.sqlite3", "sqlite"),
]

EXT_MAP = {
    ".json": ("application/json", "json"), ".yaml": ("text/yaml", "yaml"), ".yml": ("text/yaml", "yaml"),
    ".xml": ("application/xml", "xml"), ".html": ("text/html", "html"), ".htm": ("text/html", "html"),
    ".js": ("text/javascript", "javascript"), ".py": ("text/x-python", "python"), ".sh": ("text/x-shellscript", "shell"),
    ".txt": ("text/plain", "text"), ".csv": ("text/csv", "csv"), ".md": ("text/markdown", "markdown"),
}


def detect_filetype(path: str | Path, head_bytes: int = 32) -> dict[str, Any]:
    p = Path(path)
    data = b""
    try:
        with p.open("rb") as f:
            data = f.read(head_bytes)
    except Exception as e:
        return {"path": str(p), "error": str(e)}
    for magic, mime, label in MAGICS:
        if data.startswith(magic):
            return {"path": str(p), "mime": mime, "label": label, "source": "magic", "size": p.stat().st_size if p.exists() else None}
    ext = p.suffix.lower()
    if ext in EXT_MAP:
        mime, label = EXT_MAP[ext]
        return {"path": str(p), "mime": mime, "label": label, "source": "extension", "size": p.stat().st_size if p.exists() else None}
    return {"path": str(p), "mime": "application/octet-stream", "label": "unknown", "source": "fallback", "size": p.stat().st_size if p.exists() else None}


class FileType(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="filetype", description="Detect file type by magic bytes/extension (python-magic-inspired subset)", input_types=["file", "path"], category="forensics", mode="passive", credit_cost=1)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = detect_filetype(target)
        return ToolResult(score=0, flags=["filetype"], data=res, report={"findings": [res]})


if __name__ == "__main__":  # pragma: no cover
    FileType().main()
