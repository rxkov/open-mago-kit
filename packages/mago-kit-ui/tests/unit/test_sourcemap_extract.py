"""
Module: packages/mago-kit-ui/tests/unit/test_sourcemap_extract.py

Repository documentation for the Open MAGO Kit codebase.
"""

import json

from web.sourcemap_extract import extract_sourcemaps


class R:
    def __init__(self, text, status=200, headers=None):
        self.text = text
        self.content = text.encode()
        self.status_code = status
        self.headers = headers or {}
    def json(self):
        return json.loads(self.text)

def fake_get(url, timeout=10):
    if url.endswith("app.js"):
        return R("console.log(1)\n//# sourceMappingURL=app.js.map", 200, {})
    if url.endswith("app.js.map"):
        return R(json.dumps({"version":3,"sources":["src/app.ts","src/util.ts"],"sourcesContent":["a","b"]}), 200, {})
    return R("not found", 404)

def test_extract_sourcemaps():
    res = extract_sourcemaps("https://ex.test/app.js", fetch=fake_get)
    assert res["count"] == 1
    assert "src/app.ts" in res["sources"]
