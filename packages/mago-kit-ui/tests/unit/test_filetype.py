"""
Module: packages/mago-kit-ui/tests/unit/test_filetype.py

Repository documentation for the Open MAGO Kit codebase.
"""

from foundations.filetype import detect_filetype


def test_detect_filetype_png(tmp_path):
    p = tmp_path / 'x.bin'
    p.write_bytes(b'\x89PNG\r\n\x1a\n' + b'0'*20)
    res = detect_filetype(p)
    assert res['label'] == 'png'
    assert res['source'] == 'magic'

def test_detect_filetype_extension(tmp_path):
    p = tmp_path / 'a.json'
    p.write_text('{}')
    res = detect_filetype(p)
    assert res['label'] == 'json'
