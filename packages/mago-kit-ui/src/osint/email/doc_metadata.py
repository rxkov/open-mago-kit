"""Document Metadata OSINT — extract metadata from PDF, DOCX/XLSX/PPTX, images.

Native extraction for OOXML and basic PDF metadata; optional exiftool enhancement.
"""
from __future__ import annotations

import contextlib
import json as _json
import re
import zipfile
from pathlib import Path
from typing import Any
from xml.etree import ElementTree as ET

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.process import run_cmd


def _extract_ooxml(path: Path) -> dict[str, Any]:
    out: dict[str, Any] = {}
    try:
        with zipfile.ZipFile(path) as z:
            for name in ("docProps/core.xml", "docProps/app.xml"):
                if name not in z.namelist():
                    continue
                try:
                    root = ET.fromstring(z.read(name))
                except Exception:
                    continue
                for el in root.iter():
                    tag = el.tag.split("}", 1)[-1]
                    val = (el.text or "").strip()
                    if val and tag in {
                        "creator", "lastModifiedBy", "title", "subject", "description", "keywords",
                        "created", "modified", "Company", "Manager", "Application", "AppVersion",
                    }:
                        out[tag] = val
    except Exception:
        return {}
    return out


def _extract_pdf_basic(data: bytes) -> dict[str, Any]:
    # rough native extraction from Info dictionary/text
    text = data[:2_000_000].decode("latin-1", errors="ignore")
    out: dict[str, Any] = {}
    for key in ["Author", "Creator", "Producer", "Title", "Subject", "Keywords", "CreationDate", "ModDate"]:
        m = re.search(r"/" + re.escape(key) + r"\s*\((.*?)\)", text)
        if not m:
            m = re.search(r"/" + re.escape(key) + r"\s*<([0-9A-Fa-f]+)>", text)
            if m:
                with contextlib.suppress(Exception):
                    out[key] = bytes.fromhex(m.group(1)).decode("utf-16-be", errors="ignore").strip("\x00")
                continue
        if m:
            val = m.group(1).replace("\\(", "(").replace("\\)", ")").strip()
            if val:
                out[key] = val
    return out


def extract_metadata_native(target: str) -> dict[str, Any]:
    p = Path(target)
    if not p.exists() or not p.is_file():
        return {"source": "native", "error": "file not found"}
    suffix = p.suffix.lower()
    try:
        data = p.read_bytes()
    except Exception as e:
        return {"source": "native", "error": str(e)}

    if suffix in {".docx", ".xlsx", ".pptx", ".odt"} or data.startswith(b"PK\x03\x04"):
        meta = _extract_ooxml(p)
        if meta:
            return {"source": "native_ooxml", "metadata": meta}
    if suffix == ".pdf" or data.startswith(b"%PDF"):
        meta = _extract_pdf_basic(data)
        if meta:
            return {"source": "native_pdf", "metadata": meta}
    return {"source": "native", "metadata": {}}


class DocMetadata(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="doc_metadata",
            description="Extract metadata from documents (PDF, DOCX/XLSX/PPTX) — native + optional exiftool",
            input_types=["url", "file"],
            category="metadata",
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        findings = []
        score = 0

        native = extract_metadata_native(target)
        if native.get("metadata"):
            findings.append(native)
            score += 10 * len(native["metadata"])
            if any(k.lower() in {"creator", "author", "lastmodifiedby", "company", "manager"} for k in native["metadata"]):
                score += 20

        # Optional exiftool enhancement
        exif_output = run_cmd(["exiftool", "-json", target], timeout=15)
        if exif_output and not exif_output.startswith("Error"):
            try:
                metadata = _json.loads(exif_output)
                if isinstance(metadata, list) and metadata:
                    meta = metadata[0]
                    interesting_keys = [
                        "Author", "Creator", "Producer", "CreateDate", "ModifyDate", "Software",
                        "GPSLatitude", "GPSLongitude", "Title", "Subject", "Keywords", "Company", "Manager", "LastModifiedBy",
                    ]
                    extracted = {k: meta[k] for k in interesting_keys if k in meta}
                    if extracted:
                        findings.append({"source": "exiftool", "metadata": extracted})
                        score += 10 * len(extracted)
                        if "GPSLatitude" in extracted:
                            score += 30
                        if "Author" in extracted or "Company" in extracted:
                            score += 20
            except _json.JSONDecodeError:
                findings.append({"source": "exiftool", "error": "Failed to parse output"})
        elif not findings:
            findings.append({"source": "exiftool", "status": "not available or target not accessible"})

        score = min(100, score)
        return ToolResult(
            score=score,
            flags=["doc_metadata"],
            data={"metadata_fields": sum(len(f.get("metadata", {})) for f in findings), "findings": findings},
            report={"findings": findings},
        )


if __name__ == "__main__":  # pragma: no cover
    DocMetadata().main()
