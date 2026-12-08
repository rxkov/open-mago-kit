"""
Module: packages/mago-kit-ui/tests/unit/test_dep_confusion.py

Repository documentation for the Open MAGO Kit codebase.
"""

from supplychain.dep_confusion import audit_dep_confusion


def test_dep_confusion_flags_internal_name(tmp_path):
    (tmp_path / 'package.json').write_text('{"dependencies":{"corp-internal-lib":"1.0.0"}}')
    res = audit_dep_confusion(tmp_path)
    assert any('internal package name' in f['title'].lower() or 'Potential internal' in f['title'] for f in res['findings'])
