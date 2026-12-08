"""
Module: packages/mago-kit-ui/tests/unit/test_js_harvest.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.js_harvest import harvest_js


def test_js_harvest():
    js = '''
    const key = "AKIAIOSFODNN7EXAMPLE";
    fetch("/api/v1/users");
    '''
    res = harvest_js(js)
    assert res['url_count'] >= 1
    assert res['secret_count'] >= 1
    assert any('/api/v1/users' in u for u in res['urls'])
