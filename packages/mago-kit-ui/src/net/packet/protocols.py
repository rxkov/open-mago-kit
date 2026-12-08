"""
Module: packages/mago-kit-ui/src/net/packet/protocols.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import struct
from typing import Any


def parse_dns(payload: bytes) -> dict[str, Any] | None:
    if len(payload) < 12:
        return None
    tid, flags, qd, an, ns, ar = struct.unpack("!HHHHHH", payload[:12])
    off = 12
    queries = []
    for _ in range(qd):
        name, off = _read_name(payload, off)
        if off + 4 > len(payload):
            break
        qtype, qclass = struct.unpack("!HH", payload[off:off+4])
        off += 4
        queries.append({"name": name, "type": qtype, "class": qclass})
    return {"id": tid, "flags": flags, "queries": queries, "answers": an, "authority": ns, "additional": ar}


def _read_name(data: bytes, off: int) -> tuple[str, int]:
    labels = []
    for _ in range(64):
        if off >= len(data):
            break
        ln = data[off]
        if ln == 0:
            off += 1
            break
        if (ln & 0xC0) == 0xC0:
            if off + 1 < len(data):
                ptr = ((ln & 0x3F) << 8) | data[off + 1]
                part, _ = _read_name(data, ptr)
                labels.append(part)
                off += 2
            else:
                off += 1
            break
        off += 1
        labels.append(data[off:off+ln].decode("utf-8", errors="ignore"))
        off += ln
    return ".".join([label for label in labels if label]), off


def parse_http(payload: bytes) -> dict[str, Any] | None:
    try:
        text = payload[:4096].decode("iso-8859-1", errors="ignore")
    except Exception:
        return None
    lines = text.split("\r\n")
    if not lines:
        return None
    first = lines[0].split()
    if len(first) < 2:
        return None
    headers = {}
    for line in lines[1:]:
        if not line:
            break
        if ":" in line:
            k, v = line.split(":", 1)
            headers[k.strip().lower()] = v.strip()
    result: dict[str, Any] = {"headers": headers}
    if first[0].startswith("HTTP/"):
        result["status"] = first[1]
        result["reason"] = " ".join(first[2:])
    else:
        result["method"] = first[0]
        result["path"] = first[1]
        result["version"] = first[2] if len(first) > 2 else ""
    if "host" in headers:
        result["host"] = headers["host"]
    return result


def parse_tls_client_hello(payload: bytes) -> dict[str, Any] | None:
    if len(payload) < 6 or payload[0] != 0x16:
        return None
    try:
        rec_ver = f"{payload[1]}.{payload[2]}"
        rec_len = struct.unpack("!H", payload[3:5])[0]
        body = payload[5:5+rec_len]
        if not body or body[0] != 0x01:
            return None
        off = 4  # type + len3
        hs_ver = f"{body[off]}.{body[off+1]}"
        off += 2
        off += 32  # random
        if off >= len(body):
            return {"record_version": rec_ver, "handshake_version": hs_ver}
        sid_len = body[off]
        off += 1 + sid_len
        if off + 2 > len(body):
            return {"record_version": rec_ver, "handshake_version": hs_ver}
        cs_len = struct.unpack("!H", body[off:off+2])[0]
        off += 2 + cs_len
        if off >= len(body):
            return {"record_version": rec_ver, "handshake_version": hs_ver}
        comp_len = body[off]
        off += 1 + comp_len
        sni = []
        if off + 2 <= len(body):
            ext_len = struct.unpack("!H", body[off:off+2])[0]
            off += 2
            end = min(off + ext_len, len(body))
            while off + 4 <= end:
                etype, elen = struct.unpack("!HH", body[off:off+4])
                off += 4
                edata = body[off:off+elen]
                off += elen
                if etype == 0x0000 and len(edata) >= 2:
                    list_len = struct.unpack("!H", edata[:2])[0]
                    p = 2
                    while p + 3 <= 2 + list_len and p + 3 <= len(edata):
                        ntype = edata[p]
                        nlen = struct.unpack("!H", edata[p+1:p+3])[0]
                        p += 3
                        if ntype == 0:
                            sni.append(edata[p:p+nlen].decode("utf-8", errors="ignore"))
                        p += nlen
        return {"record_version": rec_ver, "handshake_version": hs_ver, "sni": sni}
    except Exception:
        return None
