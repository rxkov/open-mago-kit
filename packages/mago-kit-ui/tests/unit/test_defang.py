"""
Module: packages/mago-kit-ui/tests/unit/test_defang.py

Repository documentation for the Open MAGO Kit codebase.
"""

from intel.defang import defang, refang


def test_defang_refang():
    s = 'visit http://example.com/path and 1.2.3.4 user@example.com'
    d = defang(s)
    assert 'hxxp[://]example[.]com' in d
    assert '1[.]2[.]3[.]4' in d
    assert 'user[@]example[.]com' in d
    r = refang(d)
    assert 'http://example.com' in r
    assert '1.2.3.4' in r
    assert 'user@example.com' in r
