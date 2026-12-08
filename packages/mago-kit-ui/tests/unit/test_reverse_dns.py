"""
Module: packages/mago-kit-ui/tests/unit/test_reverse_dns.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from recon.reverse_dns import reverse_lookup


def test_reverse_lookup_uses_injected_resolver():
    res = reverse_lookup("1.2.3.4", resolver=lambda ip: "example.test")
    assert res["ip"] == "1.2.3.4"
    assert res["hostname"] == "example.test"
