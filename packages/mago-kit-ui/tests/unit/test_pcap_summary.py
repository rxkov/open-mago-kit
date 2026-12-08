"""
Module: packages/mago-kit-ui/tests/unit/test_pcap_summary.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import struct

from net.packet.pcap import parse_pcap
from net.pcap_summary import summarize_capture


def _ipv4_udp(src, dst, sport, dport, payload):
    udp = struct.pack("!HHHH", sport, dport, 8 + len(payload), 0) + payload
    ip_hdr = struct.pack(
        "!BBHHHBBH4s4s",
        0x45,
        0,
        20 + len(udp),
        1,
        0,
        64,
        17,
        0,
        bytes(map(int, src.split("."))),
        bytes(map(int, dst.split("."))),
    )
    return ip_hdr + udp


def _ethernet_ipv4(payload):
    return struct.pack("!6s6sH", b"\xaa" * 6, b"\xbb" * 6, 0x0800) + payload


def _pcap(records):
    out = bytearray(struct.pack("<IHHIIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1))
    for ts, frame in records:
        sec = int(ts)
        usec = int((ts - sec) * 1_000_000)
        out += struct.pack("<IIII", sec, usec, len(frame), len(frame))
        out += frame
    return bytes(out)


def test_parse_pcap_dns_query():
    # DNS query for example.com (minimal header + one question)
    dns = (
        b"\x12\x34"  # id
        b"\x01\x00"  # flags
        b"\x00\x01\x00\x00\x00\x00\x00\x00"  # counts
        b"\x07example\x03com\x00"  # qname
        b"\x00\x01\x00\x01"  # A, IN
    )
    frame = _ethernet_ipv4(_ipv4_udp("10.0.0.1", "8.8.8.8", 12345, 53, dns))
    parsed = parse_pcap(_pcap([(1.0, frame)]))
    assert parsed["packet_count"] == 1
    pkt = parsed["packets"][0]
    assert pkt["proto"] == "udp"
    assert pkt["dns"]["queries"][0]["name"] == "example.com"


def test_summarize_capture_aggregates_indicators():
    dns = (
        b"\x12\x34\x01\x00\x00\x01\x00\x00\x00\x00\x00\x00"
        b"\x07example\x03com\x00\x00\x01\x00\x01"
    )
    frame = _ethernet_ipv4(_ipv4_udp("10.0.0.1", "8.8.8.8", 12345, 53, dns))
    summary = summarize_capture(_pcap([(1.0, frame)]))
    assert summary["packet_count"] == 1
    assert summary["dns_queries"][0]["name"] == "example.com"
    assert summary["top_talkers"][0]["name"] in {"10.0.0.1", "8.8.8.8"}

def _ipv4_icmp(src, dst, icmp_type=8, code=0):
    icmp = struct.pack("!BBHHH", icmp_type, code, 0, 1, 1)
    ip_hdr = struct.pack(
        "!BBHHHBBH4s4s",
        0x45,
        0,
        20 + len(icmp),
        2,
        0,
        64,
        1,
        0,
        bytes(map(int, src.split('.'))),
        bytes(map(int, dst.split('.'))),
    )
    return ip_hdr + icmp


def test_parse_pcap_icmp_packet():
    frame = _ethernet_ipv4(_ipv4_icmp('10.0.0.1', '10.0.0.2', 8, 0))
    parsed = parse_pcap(_pcap([(2.0, frame)]))
    assert parsed['packet_count'] == 1
    pkt = parsed['packets'][0]
    assert pkt['proto'] == 'icmp'
    assert pkt['sport'] == 8
    assert pkt['dport'] == 0
