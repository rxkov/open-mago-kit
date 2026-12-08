"""
Module: packages/mago-kit-ui/tests/unit/test_banner_grab.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from net.banner_grab import grab_banner


def test_grab_banner_uses_connector():
    def connector(host, port, timeout):
        return True, b"SSH-2.0-OpenSSH_9.0\r\n"
    res = grab_banner("127.0.0.1", 22, connector=connector)
    assert res["open"] is True
    assert "OpenSSH" in res["banner"]
