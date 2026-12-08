"""
Module: packages/mago-kit-ui/tests/unit/test_port_scan.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from net.port_scan import parse_ports, scan_ports


def test_parse_ports_ranges_and_csv():
    assert parse_ports("80,443,8000-8002") == [80, 443, 8000, 8001, 8002]


def test_scan_ports_uses_injected_connector():
    def connector(host, port, timeout):
        if port in (22, 80):
            return True, "banner"
        return False, ""
    res = scan_ports("127.0.0.1", [22, 23, 80], connector=connector, timeout=0.1)
    assert res["target"] == "127.0.0.1"
    assert [p["port"] for p in res["open"]] == [22, 80]
    assert res["counts"]["open"] == 2
