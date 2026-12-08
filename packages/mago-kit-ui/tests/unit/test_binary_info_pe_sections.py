"""
Module: packages/mago-kit-ui/tests/unit/test_binary_info_pe_sections.py

Repository documentation for the Open MAGO Kit codebase.
"""

import struct

from forensics.binary_info import _entropy, parse_pe


def test_entropy():
    assert _entropy(b'\x00' * 100) == 0.0
    assert _entropy(bytes(range(256))) > 7.9

def test_parse_pe_sections():
    # Minimal synthetic PE with 1 section
    data = bytearray(512)
    data[0:2] = b'MZ'
    data[0x3C:0x40] = struct.pack('<I', 0x80)  # e_lfanew
    data[0x80:0x84] = b'PE\x00\x00'
    # COFF: machine=x86_64, nsec=1, timestamp, symptr, nsyms, opt_size=0xf0, chars
    data[0x84:0x98] = struct.pack('<HHIIIHH', 0x8664, 1, 0, 0, 0, 0xf0, 0x22)
    # Optional header magic PE32+
    data[0x98:0x9A] = struct.pack('<H', 0x20b)
    # entrypoint at optional+16 (0x98+16 = 0xA8)
    data[0xA8:0xAC] = struct.pack('<I', 0x1000)
    # section header at 0x80+24+0xf0 = 0x188
    sec = 0x188
    data[sec:sec+8] = b'.text\x00\x00\x00'
    data[sec+8:sec+24] = struct.pack('<IIII', 0x100, 0x1000, 0x40, 0x200)  # vsize,vaddr,raw_size,raw_ptr
    data[0x200:0x240] = b'\x90' * 0x40
    res = parse_pe(bytes(data))
    assert res is not None
    assert res['format'] == 'PE'
    assert res['machine'] == 'x86_64'
    assert res['section_headers'][0]['name'] == '.text'
    assert res['section_headers'][0]['entropy'] == 0.0
