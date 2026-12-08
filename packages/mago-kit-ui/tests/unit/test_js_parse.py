"""
Module: packages/mago-kit-ui/tests/unit/test_js_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.js_parse import parse_js


def test_parse_js_extracts_endpoints_imports_and_sourcemap():
    js = """
import {api} from './api.js';
const x = require("axios");
fetch('/api/v1/users?id=1');
axios.get("https://example.com/internal/data");
//# sourceMappingURL=app.js.map
const token = "secret_token_value";
"""
    res = parse_js(js, base='https://example.com/app.js')
    assert 'app.js.map' in res['source_maps']
    assert './api.js' in res['imports']
    assert 'axios' in res['imports']
    assert any('/api/v1/users' in u for u in res['urls'])
    assert res['url_count'] >= 1
    assert res['secret_hint_count'] >= 1
