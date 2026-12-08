"""
Module: packages/mago-kit-ui/tests/unit/test_json_structure.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from forensics.json_structure import parse_json_structure


def test_parse_json_structure_summarizes_object():
    res = parse_json_structure('{"name":"a","age":1,"tags":["x",2],"nested":{"ok":true}}')
    assert res['valid'] is True
    assert res['top_level_keys'] == ['name', 'age', 'tags', 'nested']
    s = res['structure']
    assert s['type'] == 'object'
    assert s['sample']['name']['type'] == 'string'
    assert s['sample']['tags']['type'] == 'array'
    assert 'integer' in s['sample']['tags']['item_types'] or 'number' in s['sample']['tags']['item_types']
