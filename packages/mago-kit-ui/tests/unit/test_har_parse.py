"""
Module: packages/mago-kit-ui/tests/unit/test_har_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

import json

from web.har_parse import parse_har


def test_har_parse(tmp_path):
    har = {"log":{"entries":[{"time":12.3,"request":{"method":"GET","url":"https://ex.test/api"},"response":{"status":200,"content":{"mimeType":"application/json"}}}]}}
    p = tmp_path / 't.har'
    p.write_text(json.dumps(har))
    res = parse_har(p)
    assert res['count'] == 1
    assert res['entries'][0]['host'] == 'ex.test'
    assert res['entries'][0]['status'] == 200
