"""
Module: packages/mago-kit-ui/tests/unit/test_vhost_discover.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.vhost_discover import discover_vhosts


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.content = text.encode()
        self.status_code = status
        self.headers = {}

def fake_fetch(url, headers=None, timeout=8, allow_redirects=False, **k):
    host = (headers or {}).get("Host", "")
    if host.startswith("admin."):
        return R("<title>Admin</title>", 200)
    if host.startswith("unlikely-"):
        return R("baseline", 404)
    return R("baseline", 404)

def test_discover_vhosts_finds_difference():
    res = discover_vhosts("http://10.0.0.1", domain="example.com", fetch=fake_fetch)
    assert any(f["vhost"] == "admin.example.com" for f in res["findings"])
