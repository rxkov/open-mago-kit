"""
Module: packages/mago-kit-ui/tests/unit/test_api_spec_discover.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.api_spec_discover import discover_api_specs


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_api_spec_discover():
    def fetch(url, timeout=10):
        if url == 'https://ex.test/openapi.json':
            return R('{"openapi":"3.0.0","info":{"title":"API","version":"1.0"}}')
        return R('', 404)
    res = discover_api_specs('https://ex.test', fetch=fetch)
    assert any(f['type'] == 'openapi' for f in res['found'])

def test_api_spec_discover_ui():
    def fetch(url, timeout=10):
        if url == 'https://ex.test/swagger-ui/':
            return R('<html><div id="swagger-ui"></div></html>')
        return R('', 404)
    res = discover_api_specs('https://ex.test', fetch=fetch)
    assert any(f['type'] == 'api-ui' for f in res['found'])


def test_api_spec_discover_security_findings():
    spec = '{"openapi":"3.0.0","info":{"title":"API","version":"1.0"},"components":{"securitySchemes":{"k":{"type":"apiKey","in":"query","name":"key"}}}}'
    def fetch(url, timeout=10):
        if url == 'https://ex.test/openapi.json':
            return R(spec)
        return R('', 404)
    res = discover_api_specs('https://ex.test', fetch=fetch)
    assert res['security_finding_count'] >= 1
    assert any(f['title'] == 'API key in query param' for f in res['security_findings'])
