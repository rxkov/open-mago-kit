"""
Module: packages/mago-kit-ui/src/net/packet/pcap.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import struct
from typing import Any

from .models import PacketRecord
from .protocols import parse_dns, parse_http, parse_tls_client_hello

PCAP_MAGIC_LE = 0xA1B2C3D4
PCAP_MAGIC_BE = 0xD4C3B2A1
PCAPNG_MAGIC = 0x0A0D0D0A


def _ip(addr: bytes) -> str:
    return ".".join(str(b) for b in addr)


def parse_pcap(data: bytes) -> dict[str, Any]:
    """Parse pcap or pcapng bytes into packet records."""
    if len(data) < 24:
        return {"packet_count": 0, "packets": [], "error": "short capture"}
    magic = struct.unpack("<I", data[:4])[0]
    if magic == PCAPNG_MAGIC:
        return _parse_pcapng(data)
    if magic in (PCAP_MAGIC_LE, PCAP_MAGIC_BE, 0xA1B23C4D, 0x4D3CB2A1):
        return _parse_pcap_classic(data)
    return {"packet_count": 0, "packets": [], "error": "unknown capture format"}


def _parse_pcap_classic(data: bytes) -> dict[str, Any]:
    magic = struct.unpack("<I", data[:4])[0]
    endian = "<" if magic in (PCAP_MAGIC_LE, 0xA1B23C4D) else ">"
    _, _, _, _, _, _, linktype = struct.unpack(endian + "IHHIIII", data[:24])
    off = 24
    packets: list[dict[str, Any]] = []
    idx = 0
    while off + 16 <= len(data):
        ts_sec, ts_sub, incl, _orig = struct.unpack(endian + "IIII", data[off:off + 16])
        off += 16
        if incl < 0 or off + incl > len(data):
            break
        payload = data[off:off + incl]
        off += incl
        rec = PacketRecord(index=idx, ts=float(ts_sec) + ts_sub / 1_000_000)
        _parse_frame(rec, payload, linktype)
        packets.append(rec.as_dict())
        idx += 1
    return {"format": "pcap", "packet_count": len(packets), "linktype": linktype, "packets": packets}


def _parse_pcapng(data: bytes) -> dict[str, Any]:
    off = 0
    endian = "<"
    linktype = 1
    packets: list[dict[str, Any]] = []
    idx = 0
    while off + 12 <= len(data):
        block_type = struct.unpack(endian + "I", data[off:off + 4])[0]
        # Section header defines endianness.
        if block_type == PCAPNG_MAGIC:
            bom = struct.unpack("<I", data[off + 8:off + 12])[0]
            endian = "<" if bom == 0x1A2B3C4D else ">"
        block_total_len = struct.unpack(endian + "I", data[off + 4:off + 8])[0]
        if block_total_len < 12 or off + block_total_len > len(data):
            break
        body = data[off + 8:off + block_total_len - 4]
        if block_type == 0x00000001 and len(body) >= 8:  # Interface Description Block
            linktype = struct.unpack(endian + "HH", body[:4])[0]
        elif block_type == 0x00000006 and len(body) >= 20:  # Enhanced Packet Block
            _iface_id, ts_high, ts_low, captured_len, _orig_len = struct.unpack(endian + "IIIII", body[:20])
            frame = body[20:20 + captured_len]
            ts = ((ts_high << 32) | ts_low) / 1_000_000
            rec = PacketRecord(index=idx, ts=ts)
            _parse_frame(rec, frame, linktype)
            packets.append(rec.as_dict())
            idx += 1
        elif block_type == 0x00000002 and len(body) >= 16:  # Simple Packet Block
            orig_len = struct.unpack(endian + "I", body[:4])[0]
            frame = body[4:4 + orig_len]
            rec = PacketRecord(index=idx, ts=0.0)
            _parse_frame(rec, frame, linktype)
            packets.append(rec.as_dict())
            idx += 1
        off += block_total_len
    return {"format": "pcapng", "packet_count": len(packets), "linktype": linktype, "packets": packets}


def _parse_frame(rec: PacketRecord, frame: bytes, linktype: int) -> None:
    if linktype == 1 and len(frame) >= 14:  # ethernet
        eth_type = struct.unpack("!H", frame[12:14])[0]
        payload = frame[14:]
        if eth_type == 0x0800:
            _parse_ipv4(rec, payload)
    elif linktype == 101:  # raw ip
        _parse_ipv4(rec, frame)
    elif linktype == 0 and len(frame) >= 4:  # loopback/null
        family = struct.unpack("<I", frame[:4])[0]
        if family == 2:
            _parse_ipv4(rec, frame[4:])


def _parse_ipv4(rec: PacketRecord, data: bytes) -> None:
    if len(data) < 20:
        return
    ihl = (data[0] & 0x0F) * 4
    if ihl < 20 or len(data) < ihl:
        return
    proto = data[9]
    rec.src = _ip(data[12:16])
    rec.dst = _ip(data[16:20])
    body = data[ihl:]
    if proto == 17 and len(body) >= 8:  # UDP
        rec.proto = "udp"
        rec.sport, rec.dport, ulen, _ = struct.unpack("!HHHH", body[:8])
        payload = body[8:ulen] if 8 <= ulen <= len(body) else body[8:]
        rec.payload_len = len(payload)
        if rec.dport == 53 or rec.sport == 53:
            rec.dns = parse_dns(payload)
    elif proto == 6 and len(body) >= 20:  # TCP
        rec.proto = "tcp"
        rec.sport, rec.dport, _, _, off_flags = struct.unpack("!HHIIB", body[:13])
        doff = ((off_flags >> 4) & 0x0F) * 4
        payload = body[doff:] if 20 <= doff <= len(body) else b""
        rec.payload_len = len(payload)
        if payload.startswith((b"GET ", b"POST ", b"HTTP/1", b"HEAD ", b"PUT ", b"DELETE ")):
            rec.http = parse_http(payload)
        elif payload[:1] == b"\x16":
            tls = parse_tls_client_hello(payload)
            if tls:
                rec.tls = tls
    elif proto == 1 and len(body) >= 4:  # ICMP
        rec.proto = "icmp"
        rec.sport = body[0]  # type
        rec.dport = body[1]  # code
        rec.payload_len = len(body[4:])
