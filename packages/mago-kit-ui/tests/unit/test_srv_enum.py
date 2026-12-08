"""
Module: packages/mago-kit-ui/tests/unit/test_srv_enum.py

Repository documentation for the Open MAGO Kit codebase.
"""

from types import SimpleNamespace

from recon.srv_enum import enum_srv


def test_srv_enum_finds_records():
    def resolver(name, rdtype="SRV", timeout=5.0):
        if name.startswith("_ldap._tcp.example.com"):
            return SimpleNamespace(records=[{"value": "0 100 389 dc1.example.com."}])
        return SimpleNamespace(records=[])

    res = enum_srv("example.com", names=["_ldap._tcp", "_sip._tcp"], resolver=resolver)
    assert res["count"] == 1
    assert res["found"][0]["service"] == "_ldap._tcp"
    assert "dc1.example.com" in res["found"][0]["record"]


def test_srv_enum_empty():
    res = enum_srv("example.com", names=["_ldap._tcp"], resolver=lambda n, r, t: SimpleNamespace(records=[]))
    assert res["count"] == 0
