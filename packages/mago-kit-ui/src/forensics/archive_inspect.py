"""Archive inspection (zip/tar) - safe metadata listing and zip-slip/suspicious path detection."""
from __future__ import annotations

import os
import tarfile
import zipfile
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

SUSPICIOUS_EXT = {".exe", ".dll", ".so", ".dylib", ".ps1", ".bat", ".cmd", ".sh", ".js", ".jar", ".scr"}


def _suspicious_path(name: str) -> list[str]:
    issues = []
    norm = name.replace("\\", "/")
    if norm.startswith("/") or norm.startswith("../") or "/../" in norm or norm == "..":
        issues.append("path_traversal")
    if "\x00" in name:
        issues.append("null_byte")
    ext = os.path.splitext(norm.lower())[1]
    if ext in SUSPICIOUS_EXT:
        issues.append("suspicious_extension")
    return issues


def inspect_archive(path: str | Path, limit: int = 500) -> dict[str, Any]:
    p = Path(path)
    entries = []
    findings = []
    kind = None
    try:
        if zipfile.is_zipfile(p):
            kind = "zip"
            with zipfile.ZipFile(p) as z:
                for i, info in enumerate(z.infolist()):
                    if i >= limit:
                        break
                    issues = _suspicious_path(info.filename)
                    e = {
                        "name": info.filename,
                        "size": info.file_size,
                        "compressed_size": info.compress_size,
                        "is_dir": info.is_dir(),
                        "issues": issues,
                    }
                    entries.append(e)
                    for iss in issues:
                        findings.append({"severity": "high" if iss == "path_traversal" else "medium", "title": f"Archive entry {iss}", "entry": info.filename, "issue": iss})
        elif tarfile.is_tarfile(p):
            kind = "tar"
            with tarfile.open(p) as t:
                for i, m in enumerate(t.getmembers()):
                    if i >= limit:
                        break
                    issues = _suspicious_path(m.name)
                    if m.issym() or m.islnk():
                        issues.append("link_entry")
                    e = {
                        "name": m.name,
                        "size": m.size,
                        "is_dir": m.isdir(),
                        "is_link": m.issym() or m.islnk(),
                        "issues": issues,
                    }
                    entries.append(e)
                    for iss in issues:
                        sev = "high" if iss in {"path_traversal"} else "medium"
                        findings.append({"severity": sev, "title": f"Archive entry {iss}", "entry": m.name, "issue": iss})
        else:
            return {"path": str(p), "kind": None, "error": "unsupported or not an archive", "entries": [], "findings": [], "count": 0}
    except Exception as e:
        return {"path": str(p), "kind": kind, "error": str(e)[:200], "entries": entries, "findings": findings, "count": len(findings)}

    return {
        "path": str(p),
        "kind": kind,
        "entries": entries,
        "entry_count": len(entries),
        "findings": findings,
        "count": len(findings),
        "truncated": len(entries) >= limit,
    }


class ArchiveInspect(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="archive_inspect",
            description="Safely inspect zip/tar archives for zip-slip, links, and suspicious entries (no extraction)",
            input_types=["file", "path"],
            category="forensics",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = inspect_archive(target)
        score = min(res.get("count", 0) * 20, 100)
        return ToolResult(score=score, flags=["archive_inspect"], data=res, report={"findings": res.get("findings", [])})


if __name__ == "__main__":  # pragma: no cover
    ArchiveInspect().main()
