"""
Module: packages/mago-kit-ui/tests/unit/test_dns_validator.py

Repository documentation for the Open MAGO Kit codebase.
"""

import sys
import types

from recon.dns_validator import validate_resolver


class FakeAns(list):
    pass


class NXDomainError(Exception):
    pass


class FakeResolver:
    def __init__(self, configure=False):
        self.nameservers = []
        self.timeout = 0
        self.lifetime = 0

    def resolve(self, name, rdtype):
        if "invalid" in name:
            raise NXDomainError("NXDOMAIN")
        return ["93.184.216.34"]


def test_validate_resolver_ok(monkeypatch):
    fake_dns = types.ModuleType("dns")
    fake_dns_resolver = types.ModuleType("dns.resolver")
    fake_dns_resolver.Resolver = FakeResolver
    fake_dns.resolver = fake_dns_resolver
    monkeypatch.setitem(sys.modules, "dns", fake_dns)
    monkeypatch.setitem(sys.modules, "dns.resolver", fake_dns_resolver)
    res = validate_resolver("1.1.1.1")
    assert res["ok"] is True
    assert any(c["check"] == "known_domain" and c["ok"] for c in res["checks"])
