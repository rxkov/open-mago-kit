"""
Module: packages/mago-kit-ui/tests/unit/test_vuln_match.py

Repository documentation for the Open MAGO Kit codebase.
"""

import json

from supplychain.vuln_match import load_inventory, match_vulns


def test_vuln_match(tmp_path):
    adv = [{"id":"ADV-1","package":"requests","ecosystem":"pypi","affected_ranges":[">=2.0,<2.31.0"],"fixed":"2.31.0","severity":"high","summary":"test"}]
    inv = [{"name":"requests","version":"2.25.1","ecosystem":"pypi"}]
    findings = match_vulns(inv, adv)
    assert len(findings) == 1
    assert findings[0]['id'] == 'ADV-1'

def test_load_inventory_requirements(tmp_path):
    p = tmp_path / 'requirements.txt'
    p.write_text('requests==2.25.1\nflask==2.0.0\n')
    inv = load_inventory(p)
    assert any(x['name'] == 'requests' and x['version'] == '2.25.1' for x in inv)

def test_load_inventory_package_lock_v7(tmp_path):
    p = tmp_path / 'package-lock.json'
    p.write_text(json.dumps({
        "name": "app", "lockfileVersion": 3,
        "packages": {
            "": {"name": "app", "version": "1.0.0"},
            "node_modules/lodash": {"version": "4.17.20"}
        }
    }))
    inv = load_inventory(p)
    assert any(x['name'] == 'lodash' and x['version'] == '4.17.20' and x['ecosystem'] == 'npm' for x in inv)

def test_load_inventory_pipfile_lock(tmp_path):
    p = tmp_path / 'Pipfile.lock'
    p.write_text(json.dumps({"default": {"requests": {"version": "==2.25.1"}}, "develop": {}}))
    inv = load_inventory(p)
    assert any(x['name'] == 'requests' and x['version'] == '2.25.1' and x['ecosystem'] == 'pypi' for x in inv)

def test_load_inventory_poetry_lock(tmp_path):
    p = tmp_path / 'poetry.lock'
    p.write_text('[[package]]\nname = "django"\nversion = "3.2.0"\n\n[[package]]\nname = "sqlparse"\nversion = "0.4.1"\n')
    inv = load_inventory(p)
    assert any(x['name'] == 'django' and x['version'] == '3.2.0' for x in inv)
    assert any(x['name'] == 'sqlparse' and x['version'] == '0.4.1' for x in inv)
