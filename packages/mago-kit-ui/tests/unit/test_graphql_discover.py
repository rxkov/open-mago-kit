"""
Module: packages/mago-kit-ui/tests/unit/test_graphql_discover.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.graphql_discover import probe_graphql


class Resp:
    def __init__(self, status_code=200, text='{"data":{"__typename":"Query"}}', headers=None):
        self.status_code=status_code
        self.text=text
        self.headers=headers or {"content-type":"application/json"}


def test_probe_graphql_detects_endpoint():
    def fetch(url, method="POST", json=None, timeout=10):
        return Resp(200, '{"data":{"__typename":"Query"}}')
    res = probe_graphql("https://ex.test/graphql", fetch=fetch)
    assert res["graphql"] is True
