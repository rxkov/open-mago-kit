"""
Module: packages/mago-kit-ui/tests/unit/test_service_detect.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from net.service_detect import detect_service


def test_detect_service_identifies_ssh_banner():
    res = detect_service("example.com", 22, banner="SSH-2.0-OpenSSH_9.6p1 Ubuntu-3")
    assert res["open"] is True
    assert res["service"] == "ssh"
    assert res["product"] == "openssh"
    assert "9.6p1" in (res["version"] or "")


def test_detect_service_uses_port_when_banner_unknown():
    res = detect_service("example.com", 443, banner="")
    assert res["service"] == "https"
    assert res["product"] is None
    assert res["confidence"] == "medium"
