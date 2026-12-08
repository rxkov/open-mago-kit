"""
Module: packages/mago-kit-ui/tests/unit/test_crtsh_enum.py

Repository documentation for the Open MAGO Kit codebase.
"""

from typing import ClassVar

from recon.crtsh_enum import crtsh_enum


class R:
    status_code = 200
    text = '[{"name_value":"www.example.com\\napi.example.com"},{"name_value":"*.dev.example.com"}]'
    headers: ClassVar[dict[str, str]] = {}
    content = text.encode()


def test_crtsh_enum():
    res = crtsh_enum("example.com", fetch=lambda url, timeout=20: R())
    assert "www.example.com" in res["subdomains"]
    assert "api.example.com" in res["subdomains"]
    assert "dev.example.com" in res["subdomains"]
    assert res["count"] == 3
