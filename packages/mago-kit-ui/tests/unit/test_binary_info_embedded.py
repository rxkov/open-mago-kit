"""
Module: packages/mago-kit-ui/tests/unit/test_binary_info_embedded.py

Repository documentation for the Open MAGO Kit codebase.
"""

from forensics.binary_info import analyze_file


def test_embedded_signature_scan(tmp_path):
    # put a ZIP signature at offset 10 inside random bytes
    p = tmp_path / 'blob.bin'
    p.write_bytes(b'\x00'*10 + b'PK\x03\x04' + b'\x00'*20)
    res = analyze_file(p)
    offs = [s['offset'] for s in res.get('embedded_signatures', [])]
    assert 10 in offs
