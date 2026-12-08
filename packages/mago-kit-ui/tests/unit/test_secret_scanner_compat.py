"""
Module: packages/mago-kit-ui/tests/unit/test_secret_scanner_compat.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from defense.commit_leak_scanner_logic import scan_text


def test_commit_leak_scanner_logic_compat_uses_secret_engine():
    findings = scan_text("token=ghp_abcdefghijklmnopqrstuvwxyz0123456789")
    assert findings
    f = findings[0]
    assert "value" in f
    assert "full_value" not in f or f["full_value"] != "ghp_abcdefghijklmnopqrstuvwxyz0123456789"
    assert f.get("rule") or f.get("pattern")
