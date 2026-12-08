"""
Module: packages/mago-kit-ui/tests/unit/test_license_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from supplychain.license_audit import audit_licenses


def test_license_audit_missing(tmp_path):
    (tmp_path / 'package.json').write_text('{"name":"pkg","version":"1.0.0"}')
    res = audit_licenses(tmp_path)
    assert any(f['title'] == 'Missing license metadata' for f in res['findings'])

def test_license_audit_present(tmp_path):
    (tmp_path / 'package.json').write_text('{"name":"pkg","version":"1.0.0","license":"MIT"}')
    res = audit_licenses(tmp_path)
    assert res['count'] == 0
