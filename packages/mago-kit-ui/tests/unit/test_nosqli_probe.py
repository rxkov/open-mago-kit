"""
Module: packages/mago-kit-ui/tests/unit/test_nosqli_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.nosqli_probe import probe_nosqli


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_nosqli_probe_detects_mongo_error():
    def fetch(url, timeout=10, allow_redirects=True):
        if '%24ne' in url or '$ne' in url or '%5B%24ne%5D' in url:
            return R('MongoError: unknown operator $ne', 500)
        return R('ok', 200)
    res = probe_nosqli('https://ex.test/?id=1', fetch=fetch)
    assert res['count'] >= 1
    assert res['findings'][0]['param'] == 'id'

