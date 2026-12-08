"""
Module: packages/mago-kit-ui/tests/unit/test_lockfile_inventory.py

Repository documentation for the Open MAGO Kit codebase.
"""

import json

from supplychain.lockfile_inventory import load_inventory


def test_load_inventory_package_json(tmp_path):
    p = tmp_path / "package.json"
    p.write_text(json.dumps({"dependencies": {"lodash": "^4.17.21"}}))
    inv = load_inventory(p)
    assert any(x["name"] == "lodash" and x["ecosystem"] == "npm" for x in inv)
