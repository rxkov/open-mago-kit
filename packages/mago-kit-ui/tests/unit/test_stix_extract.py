"""
Module: packages/mago-kit-ui/tests/unit/test_stix_extract.py

Repository documentation for the Open MAGO Kit codebase.
"""

import json

from intel.stix_extract import extract_stix


def test_stix_extract(tmp_path):
    bundle = {
        "type": "bundle", "id": "bundle--1", "objects": [
            {"type": "indicator", "id": "indicator--1", "name": "Bad IP", "pattern": "[ipv4-addr:value = '1.2.3.4']", "pattern_type": "stix", "valid_from": "2026-01-01T00:00:00Z"},
            {"type": "attack-pattern", "id": "attack-pattern--1", "name": "Phishing", "description": "desc"},
            {"type": "relationship", "id": "relationship--1", "relationship_type": "indicates", "source_ref": "indicator--1", "target_ref": "attack-pattern--1"},
        ]
    }
    p = tmp_path / 'b.json'
    p.write_text(json.dumps(bundle))
    res = extract_stix(p)
    assert res['counts']['indicators'] == 1
    assert res['counts']['ttps'] == 1
    assert res['counts']['relationships'] == 1
    assert res['indicators'][0]['pattern'] == "[ipv4-addr:value = '1.2.3.4']"
