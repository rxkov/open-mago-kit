"""
Module: packages/mago-kit-ui/tests/unit/test_udp_scan.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from net.udp_scan import parse_ports


def test_parse_ports_range_and_dedupe():
    assert parse_ports("53,161,53,100-102") == [53, 100, 101, 102, 161]


def test_scan_udp_uses_injected_behavior(monkeypatch):
    from net import udp_scan

    def fake_probe(host, port, timeout=1.0, payload=None):
        if port == 53:
            return {"port": 53, "state": "open", "reason": "udp-response", "bytes": 1, "banner": "dns"}
        if port == 123:
            return {"port": 123, "state": "open|filtered", "reason": "timeout", "bytes": 0, "banner": ""}
        return {"port": port, "state": "closed", "reason": "icmp-port-unreachable", "bytes": 0, "banner": ""}

    monkeypatch.setattr(udp_scan, "probe_udp", fake_probe)
    res = udp_scan.scan_udp("127.0.0.1", [53, 123, 161], timeout=0.1, workers=2)
    assert res["counts"]["open"] == 1
    assert res["counts"]["open_filtered"] == 1
    assert res["counts"]["closed"] == 1
    assert res["counts"]["scanned"] == 3
