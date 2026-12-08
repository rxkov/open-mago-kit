"""
Module: packages/mago-kit-ui/tests/unit/test_strings_extract.py

Repository documentation for the Open MAGO Kit codebase.
"""

from forensics.strings_extract import extract_strings


def test_extract_ascii_strings():
    data = b"\x00\x01hello world\x00\xffBIN\x00"
    res = extract_strings(data, min_len=4)
    vals = [s['value'] for s in res['strings']]
    assert 'hello world' in vals
    assert res['count'] >= 1
