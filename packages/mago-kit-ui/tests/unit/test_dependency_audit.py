"""
Module: packages/mago-kit-ui/tests/unit/test_dependency_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from supplychain.dependency_audit import audit_dependencies


def test_dependency_audit_unpinned(tmp_path):
    (tmp_path/'requirements.txt').write_text('requests\nflask==2.0\n')
    res=audit_dependencies(tmp_path)
    assert any('requests' in f['detail'] for f in res['findings'])
