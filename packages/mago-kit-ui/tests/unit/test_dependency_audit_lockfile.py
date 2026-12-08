"""
Module: packages/mago-kit-ui/tests/unit/test_dependency_audit_lockfile.py

Repository documentation for the Open MAGO Kit codebase.
"""

from supplychain.dependency_audit import audit_dependencies


def test_dependency_audit_missing_lockfile(tmp_path):
    (tmp_path / 'package.json').write_text('{"dependencies":{"left-pad":"*"}}')
    res = audit_dependencies(tmp_path)
    assert any(f['title'] == 'Missing JS lockfile' for f in res['findings'])
    assert any(f['title'] == 'Unpinned npm dependency' for f in res['findings'])
