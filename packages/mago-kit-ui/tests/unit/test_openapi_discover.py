"""
Module: packages/mago-kit-ui/tests/unit/test_openapi_discover.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.openapi_discover import extract_openapi_paths


def test_extract_openapi_paths_json():
    doc = {"paths": {"/users": {"get": {}}, "/users/{id}": {"post": {}}}}
    res = extract_openapi_paths(doc)
    assert "/users" in res
    assert "/users/{id}" in res

from web.openapi_discover import discover_openapi


class R:
    def __init__(self, status=200, text='{}'):
        self.status_code = status
        self.text = text


def test_discover_openapi_uses_fetch():
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        if url.endswith('/openapi.json'):
            return R(200, '{"paths": {"/health": {"get": {}}}}')
        return R(404, '')

    res = discover_openapi('https://api.test', fetch=fetch)
    assert res['source'] == 'https://api.test/openapi.json'
    assert res['paths'] == ['/health']
    assert calls[0].endswith('/openapi.json')
