"""
Module: packages/mago-kit-ui/tests/unit/test_packet_pcap.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import struct

from net.packet import parse_dns, parse_http, parse_pcap


def _pcap_global():
    return struct.pack("<IHHIIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1)


def _pcap_record(payload: bytes, ts=0):
    return struct.pack("<IIII", ts, 0, len(payload), len(payload)) + payload


def _ether_ipv4_udp(src_ip, dst_ip, sport, dport, udp_payload):
    eth = b"\xaa\xbb\xcc\xdd\xee\xff\x11\x22\x33\x44\x55\x66\x08\x00"
    ip = struct.pack("!BBHHHBBH4s4s", 69, 0, 20 + 8 + len(udp_payload), 0, 0, 64, 17, 0, bytes(map(int, src_ip.split('.'))), bytes(map(int, dst_ip.split('.'))))
    udp = struct.pack("!HHHH", sport, dport, 8 + len(udp_payload), 0)
    return eth + ip + udp + udp_payload


def _ether_ipv4_tcp(src_ip, dst_ip, sport, dport, tcp_payload):
    eth = b"\xaa\xbb\xcc\xdd\xee\xff\x11\x22\x33\x44\x55\x66\x08\x00"
    ip = struct.pack("!BBHHHBBH4s4s", 69, 0, 20 + 20 + len(tcp_payload), 0, 0, 64, 6, 0, bytes(map(int, src_ip.split('.'))), bytes(map(int, dst_ip.split('.'))))
    tcp = struct.pack("!HHIIBBHHH", sport, dport, 1, 0, 5 << 4, 0x18, 8192, 0, 0)
    return eth + ip + tcp + tcp_payload


def test_parse_pcap_dns_http_tls_metadata():
    # DNS query for example.com
    dns = b"\x12\x34" + b"\x01\x00" + b"\x00\x01" + b"\x00\x00"*3
    dns += b"\x07example\x03com\x00" + struct.pack("!HH", 1, 1)
    # HTTP request
    http = b"GET /index.html HTTP/1.1\r\nHost: example.com\r\n\r\n"
    # TLS ClientHello minimal with SNI
    sni = b"example.com"
    ext = b"\x00\x00" + struct.pack("!H", 5 + len(sni)) + struct.pack("!H", 3 + len(sni)) + b"\x00" + struct.pack("!H", len(sni)) + sni
    ch = b"\x01" + struct.pack("!I", 30)[1:] + b"\x03\x03" + (b"\x00" * 32) + b"\x00" + struct.pack("!H", 2) + b"\x13\x01" + b"\x01\x00" + struct.pack("!H", len(ext)) + ext
    tls = b"\x16\x03\x01" + struct.pack("!H", len(ch)) + ch

    pcap = _pcap_global()
    pcap += _pcap_record(_ether_ipv4_udp("1.1.1.1","8.8.8.8",12345,53,dns), ts=1)
    pcap += _pcap_record(_ether_ipv4_tcp("10.0.0.1","93.184.216.34",12346,80,http), ts=2)
    pcap += _pcap_record(_ether_ipv4_tcp("10.0.0.1","93.184.216.34",12347,443,tls), ts=3)

    parsed = parse_pcap(pcap)
    assert parsed["packet_count"] == 3
    dns_msgs = [p["dns"] for p in parsed["packets"] if p.get("dns")]
    http_msgs = [p["http"] for p in parsed["packets"] if p.get("http")]
    tls_msgs = [p["tls"] for p in parsed["packets"] if p.get("tls")]
    assert any(m["queries"][0]["name"] == "example.com" for m in dns_msgs)
    assert any(m["host"] == "example.com" and m["method"] == "GET" for m in http_msgs)
    assert any("example.com" in m.get("sni", []) for m in tls_msgs)


def test_parse_helpers_on_raw_payloads():
    dns = b"\x12\x34\x01\x00\x00\x01\x00\x00\x00\x00\x00\x00\x07example\x03com\x00\x00\x01\x00\x01"
    assert parse_dns(dns)["queries"][0]["name"] == "example.com"
    http = b"GET / HTTP/1.1\r\nHost: a.test\r\n\r\n"
    assert parse_http(http)["host"] == "a.test"
