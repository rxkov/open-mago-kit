"""
Module: packages/mago-kit-ui/tests/unit/test_parse_ports.py

Repository documentation for the Open MAGO Kit codebase.
"""

from net.parse_ports import parse_ports


def test_parse_ports():
    assert parse_ports('80,443,8000-8002') == [80, 443, 8000, 8001, 8002]
    assert parse_ports('22') == [22]
