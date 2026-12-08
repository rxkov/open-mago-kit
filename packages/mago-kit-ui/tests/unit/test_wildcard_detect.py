"""
Module: packages/mago-kit-ui/tests/unit/test_wildcard_detect.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from recon import wildcard_detect


def test_wildcard_detect_tool_uses_detector(monkeypatch):
    monkeypatch.setattr(wildcard_detect, "detect_wildcard", lambda domain, timeout=5.0: {"wildcard": True, "ips": ["1.2.3.4"]})
    tool = wildcard_detect.WildcardDetect()
    result = tool.execute("example.com")
    assert result.data["wildcard"] is True
    assert result.data["domain"] == "example.com"
