"""
Module: packages/mago-kit-ui/tests/unit/test_param_discover.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.param_discover import discover_params


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.content = text.encode()
        self.status_code = status
        self.headers = {"content-type": "text/html"}

def test_discover_params_passive():
    html = '<form><input name="email"/><input name="token"/></form><a href="/?q=test">'
    res = discover_params("https://ex.test", fetch=lambda u,**k: R(html))
    assert "email" in res["params"]
    assert "token" in res["params"]
    assert "q" in res["params"]


def test_discover_params_active_post():
    html = "<html><body>ok</body></html>"
    def fetch(u, **k):
        method = k.get("method", "GET")
        data = k.get("data") or {}
        if method == "POST" and "debug" in data:
            return R(html + ("X" * 120), status=200)
        return R(html, status=200)
    res = discover_params("https://ex.test", fetch=fetch, active=True, wordlist=["debug"], method="POST")
    assert any(p["name"] == "debug" for p in res["active_params"])
    assert res["method"] == "POST"
