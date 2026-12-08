"""
Module: packages/mago-kit-ui/tests/unit/test_cidr_utils.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.cidr_utils import expand_cidr, parse_cidr


def test_parse_and_expand_cidr():
    info = parse_cidr("192.168.0.0/30")
    assert info["size"] == 4
    assert "192.168.0.1" in expand_cidr("192.168.0.0/30")
