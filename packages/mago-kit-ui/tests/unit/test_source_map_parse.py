"""
Module: packages/mago-kit-ui/tests/unit/test_source_map_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.source_map_parse import parse_source_map


def test_parse_source_map_summarizes_sources():
    text = '{"version":3,"file":"app.js","sourceRoot":"","sources":["webpack://app/src/index.ts","webpack://app/src/util.ts"],"sourcesContent":["a","b"],"names":["foo"],"mappings":"AAAA;"}'
    res = parse_source_map(text)
    assert res['valid'] is True
    assert res['version'] == 3
    assert res['source_count'] == 2
    assert res['has_sources_content'] is True
    assert res['has_mappings'] is True
    assert 'webpack://app/src/index.ts' in res['exposed_paths']

from core.store import StateStore
from web.source_map_parse import parse_source_maps_many


def test_parse_source_maps_many_checkpoint_resume(tmp_path):
    calls = []

    class R:
        def __init__(self):
            self.status_code = 200
            self.text = '{"version":3,"file":"app.js","sources":["src/a.ts"],"sourcesContent":["x"],"names":[],"mappings":"AAAA;"}'
            self.headers: dict[str, str] = {}

    def fetch(url, timeout=10):
        calls.append(url)
        return R()

    targets = ["https://example.com/a.js.map", "https://example.com/b.js.map"]
    store = StateStore(db_path=tmp_path / "state.db")
    first = parse_source_maps_many(targets, fetch=fetch, checkpoint_id="sm-1", store=store, async_mode=True)
    assert first["count"] == 2
    assert first["valid_count"] == 2
    assert first["resumed"] is False
    assert len(calls) == 2

    second = parse_source_maps_many(targets, fetch=fetch, checkpoint_id="sm-1", store=store, async_mode=True)
    assert second["count"] == 2
    assert second["valid_count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
