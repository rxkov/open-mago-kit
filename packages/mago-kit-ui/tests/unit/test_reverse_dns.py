from __future__ import annotations

from recon.reverse_dns import reverse_lookup


def test_reverse_lookup_uses_injected_resolver():
    res = reverse_lookup("1.2.3.4", resolver=lambda ip: "example.test")
    assert res["ip"] == "1.2.3.4"
    assert res["hostname"] == "example.test"
