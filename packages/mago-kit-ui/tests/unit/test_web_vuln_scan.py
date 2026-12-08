"""
Module: packages/mago-kit-ui/tests/unit/test_web_vuln_scan.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.vuln_scan import (
    scan_error_sqli,
    scan_open_redirect,
    scan_path_traversal,
    scan_reflected_xss,
)


class Resp:
    def __init__(self, text="", status_code=200, headers=None, url=""):
        self.text = text
        self.status_code = status_code
        self.headers = headers or {}
        self.url = url


def test_reflected_xss_detects_marker():
    payload = "<svg onload=alert(1)>"
    def fetch(url, params=None):
        p = params or {}
        v = next(iter(p.values()), "")
        return Resp(text=f"hello {v}", status_code=200, url=url)
    findings = scan_reflected_xss("https://example.test/search", fetch=fetch, param="q", payload=payload)
    assert findings
    assert findings[0]["type"] == "xss_reflected"


def test_error_sqli_detects_db_error():
    def fetch(url, params=None):
        return Resp(text="You have an error in your SQL syntax near '1'", status_code=500, url=url)
    findings = scan_error_sqli("https://example.test/item", fetch=fetch, param="id")
    assert findings
    assert findings[0]["type"] == "sqli_error"


def test_open_redirect_detects_location():
    def fetch(url, params=None, allow_redirects=False):
        return Resp(text="", status_code=302, headers={"Location": "https://example.invalid/redirect-check"}, url=url)
    findings = scan_open_redirect("https://example.test/redirect", fetch=fetch, param="next")
    assert findings
    assert findings[0]["type"] == "open_redirect"


def test_open_redirect_ignores_canary_echoed_in_same_host_redirect():
    # Canonical-host redirect that merely carries the canary in the query string
    # (observed on staging.airtable.com) is not an open redirect.
    def fetch(url, params=None, allow_redirects=False):
        return Resp(
            text="",
            status_code=301,
            headers={"Location": "https://www.example.test/?next=https%3A%2F%2Fexample.invalid%2Fredirect-check"},
            url=url,
        )
    findings = scan_open_redirect("https://example.test/redirect", fetch=fetch, param="next")
    assert findings == []


def test_open_redirect_ignores_final_url_with_canary_in_query():
    def fetch(url, params=None, allow_redirects=True):
        return Resp(
            text="",
            status_code=200,
            headers={},
            url="https://www.example.test/?next=https%3A%2F%2Fexample.invalid%2Fredirect-check",
        )
    findings = scan_open_redirect("https://example.test/redirect", fetch=fetch, param="next")
    assert findings == []


def test_path_traversal_detects_etc_passwd_marker():
    def fetch(url, params=None):
        return Resp(text="root:x:0:0:root:/root:/bin/bash", status_code=200, url=url)
    findings = scan_path_traversal("https://example.test/download", fetch=fetch, param="file")
    assert findings
    assert findings[0]["type"] == "path_traversal"
