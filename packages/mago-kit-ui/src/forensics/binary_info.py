"""Native binary/file metadata identification (Binwalk/Detect-It-Easy/PE-tree lite).

Detects file signatures, parses basic ELF/PE/Mach-O headers, and reports metadata.
Pure Python, no external binary dependencies.
"""
from __future__ import annotations

import hashlib
import math
import struct
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

MAGICS = [
    (b"\x7fELF", "ELF", "executable"),
    (b"MZ", "PE/DOS", "executable"),
    (b"\xfe\xed\xfa\xce", "Mach-O 32", "executable"),
    (b"\xfe\xed\xfa\xcf", "Mach-O 64", "executable"),
    (b"\xcf\xfa\xed\xfe", "Mach-O 64 LE", "executable"),
    (b"\xce\xfa\xed\xfe", "Mach-O 32 LE", "executable"),
    (b"PK\x03\x04", "ZIP/JAR/APK/DOCX", "archive"),
    (b"\x1f\x8b", "GZIP", "archive"),
    (b"Rar!\x1a\x07", "RAR", "archive"),
    (b"%PDF", "PDF", "document"),
    (b"\x89PNG\r\n\x1a\n", "PNG", "image"),
    (b"\xff\xd8\xff", "JPEG", "image"),
    (b"GIF87a", "GIF", "image"),
    (b"GIF89a", "GIF", "image"),
    (b"SQLite format 3\x00", "SQLite", "database"),
]


EMBEDDED_MAGICS = [*MAGICS, (b"%!PS", "PostScript", "document"), (b"PK\x05\x06", "ZIP EOCD", "archive"), (b"7z\xbc\xaf'\x1c", "7z", "archive"), (b"BZh", "BZIP2", "archive")]


def detect_magic(data: bytes) -> list[dict[str, Any]]:
    hits = []
    for sig, name, kind in MAGICS:
        if data.startswith(sig):
            hits.append({"name": name, "kind": kind, "offset": 0, "magic": sig.hex()})
    if data[:4] == b"\x00\x00\x01\x00":
        hits.append({"name": "ICO", "kind": "image", "offset": 0, "magic": data[:4].hex()})
    return hits


def scan_embedded_signatures(data: bytes, limit: int = 20, step: int = 1) -> list[dict[str, Any]]:
    hits: list[dict[str, Any]] = []
    seen = set()
    # scan at offsets; for performance, check only selected magics and skip byte-by-byte for large files by sampling? keep simple
    max_scan = min(len(data), 2_000_000)
    for off in range(max_scan):
        for sig, name, kind in EMBEDDED_MAGICS:
            if data.startswith(sig, off):
                key = (off, name)
                if key in seen:
                    continue
                seen.add(key)
                hits.append({"name": name, "kind": kind, "offset": off, "magic": sig.hex()})
                if len(hits) >= limit:
                    return hits
    return hits


def parse_elf(data: bytes) -> dict[str, Any] | None:
    if not data.startswith(b"\x7fELF") or len(data) < 0x14:
        return None
    ei_class = data[4]
    ei_data = data[5]
    endian = "<" if ei_data == 1 else ">"
    bits = 32 if ei_class == 1 else 64
    try:
        e_type, e_machine = struct.unpack(endian + "HH", data[16:20])
        if bits == 64 and len(data) >= 0x40:
            e_entry = struct.unpack(endian + "Q", data[0x18:0x20])[0]
        elif bits == 32 and len(data) >= 0x34:
            e_entry = struct.unpack(endian + "I", data[0x18:0x1C])[0]
        else:
            e_entry = 0
    except Exception:
        return {"format": "ELF", "bits": bits}
    machines = {3: "x86", 62: "x86_64", 40: "ARM", 183: "AArch64", 243: "RISC-V"}
    types = {1: "REL", 2: "EXEC", 3: "DYN", 4: "CORE"}
    return {
        "format": "ELF",
        "bits": bits,
        "endian": "little" if ei_data == 1 else "big",
        "type": types.get(e_type, str(e_type)),
        "machine": machines.get(e_machine, str(e_machine)),
        "entrypoint": hex(e_entry),
    }


def _entropy(data: bytes) -> float:
    if not data:
        return 0.0
    freq = [0] * 256
    for b in data:
        freq[b] += 1
    ent = 0.0
    ln = len(data)
    for c in freq:
        if c:
            p = c / ln
            ent -= p * math.log2(p)
    return round(ent, 4)


def parse_pe(data: bytes) -> dict[str, Any] | None:
    if not data.startswith(b"MZ") or len(data) < 0x40:
        return None
    try:
        pe_off = struct.unpack("<I", data[0x3C:0x40])[0]
        if len(data) < pe_off + 6 or data[pe_off:pe_off+4] != b"PE\x00\x00":
            return {"format": "DOS/MZ", "pe_header": False}
        machine, nsec, _, _, _, opt_size, chars = struct.unpack("<HHIIIHH", data[pe_off+4:pe_off+24])
        machines = {0x14c: "x86", 0x8664: "x86_64", 0x1c0: "ARM", 0xaa64: "AArch64"}
        info: dict[str, Any] = {
            "format": "PE",
            "machine": machines.get(machine, hex(machine)),
            "sections": nsec,
            "characteristics": hex(chars),
        }
        if opt_size >= 2 and len(data) >= pe_off + 24 + 2:
            magic = struct.unpack("<H", data[pe_off+24:pe_off+26])[0]
            info["pe32_plus"] = magic == 0x20b
            if magic in (0x10b, 0x20b) and len(data) >= pe_off + 24 + 28:
                entry = struct.unpack("<I", data[pe_off+40:pe_off+44])[0]
                info["entrypoint_rva"] = hex(entry)
        # section headers
        sec_off = pe_off + 24 + opt_size
        sec_list = []
        for i in range(min(nsec, 32)):
            off = sec_off + i * 40
            if len(data) < off + 40:
                break
            name = data[off:off+8].split(b"\x00", 1)[0].decode("ascii", errors="ignore")
            vsize, vaddr, raw_size, raw_ptr = struct.unpack("<IIII", data[off+8:off+24])
            raw = data[raw_ptr:raw_ptr+raw_size] if raw_ptr and raw_size else b""
            sec_list.append({
                "name": name, "virtual_size": vsize, "virtual_address": hex(vaddr),
                "raw_size": raw_size, "entropy": _entropy(raw[:65536]),
            })
        if sec_list:
            info["section_headers"] = sec_list
            info["high_entropy_sections"] = [s["name"] for s in sec_list if s["entropy"] >= 7.0]
        return info
    except Exception:
        return {"format": "PE", "error": "parse_error"}


def parse_macho(data: bytes) -> dict[str, Any] | None:
    if len(data) < 28:
        return None
    magics = {
        b"\xfe\xed\xfa\xce": (">", 32),
        b"\xfe\xed\xfa\xcf": (">", 64),
        b"\xce\xfa\xed\xfe": ("<", 32),
        b"\xcf\xfa\xed\xfe": ("<", 64),
    }
    m = magics.get(data[:4])
    if not m:
        return None
    endian, bits = m
    try:
        if bits == 64:
            cputype, _cpusub, filetype, ncmds, _sizeofcmds, flags, _ = struct.unpack(endian + "IiiIIII", data[4:32])
        else:
            cputype, _cpusub, filetype, ncmds, _sizeofcmds, flags = struct.unpack(endian + "IiiIII", data[4:28])
        cpu_names = {7: "x86", 0x01000007: "x86_64", 12: "ARM", 0x0100000c: "AArch64"}
        filetypes = {1: "OBJECT", 2: "EXECUTE", 6: "DYLIB", 8: "BUNDLE", 10: "DSYM"}
        return {
            "format": "Mach-O",
            "bits": bits,
            "endian": "little" if endian == "<" else "big",
            "cpu_type": cpu_names.get(cputype, hex(cputype)),
            "filetype": filetypes.get(filetype, str(filetype)),
            "ncmds": ncmds,
            "flags": hex(flags),
        }
    except Exception:
        return {"format": "Mach-O", "bits": bits}


def analyze_file(path: str | Path) -> dict[str, Any]:
    p = Path(path)
    data = p.read_bytes()
    size = len(data)
    sha256 = hashlib.sha256(data).hexdigest()
    md5 = hashlib.md5(data).hexdigest()
    magics = detect_magic(data)
    embedded = scan_embedded_signatures(data)
    info: dict[str, Any] = {
        "path": str(p),
        "size": size,
        "sha256": sha256,
        "md5": md5,
        "magics": magics,
        "embedded_signatures": embedded,
    }
    elf = parse_elf(data)
    if elf:
        info["elf"] = elf
    pe = parse_pe(data)
    if pe:
        info["pe"] = pe
    macho = parse_macho(data)
    if macho:
        info["macho"] = macho
    # strings count (quick)
    printable = sum(1 for b in data if 32 <= b < 127 or b in (9, 10, 13))
    info["printable_ratio"] = round(printable / size, 4) if size else 0
    return info


class BinaryInfo(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="binary_info",
            description="Native binary/file metadata and format identification (Binwalk/Detect-It-Easy lite)",
            input_types=["file", "path"],
            category="forensics",
            mode="passive",
            credit_cost=8,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = analyze_file(target)
        return ToolResult(score=50 if res.get("magics") else 0, flags=["binary_info"], data=res, report={"findings": res.get("magics", [])})


if __name__ == "__main__":  # pragma: no cover
    BinaryInfo().main()
