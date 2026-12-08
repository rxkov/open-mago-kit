"""
Module: packages/mago-kit-ui/tests/unit/test_zone_transfer.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.zone_transfer import attempt_zone_transfer


def test_zone_transfer_success():
    def fake_axfr(domain, ns, timeout=5.0):
        return [
            {"name": "@", "type": "A", "value": "1.2.3.4", "ttl": 300},
            {"name": "www", "type": "A", "value": "1.2.3.5", "ttl": 300},
        ]

    res = attempt_zone_transfer("example.com", nameservers=["ns1.example.com"], query_fn=fake_axfr)
    assert res["vulnerable"] is True
    assert res["count"] == 2
    assert res["successful"][0]["nameserver"] == "ns1.example.com"


def test_zone_transfer_failure():
    def fake_axfr(domain, ns, timeout=5.0):
        raise Exception("REFUSED")

    res = attempt_zone_transfer("example.com", nameservers=["ns1.example.com"], query_fn=fake_axfr)
    assert res["vulnerable"] is False
    assert res["count"] == 0
    assert "error" in res["findings"][0]
