"""
Module: packages/mago-kit-ui/tests/unit/test_binary_info.py

Repository documentation for the Open MAGO Kit codebase.
"""

from forensics.binary_info import analyze_file


def test_binary_info_detects_elf(tmp_path):
    # minimal ELF64 header (enough for parser)
    data = bytearray(0x40)
    data[0:4] = b'\x7fELF'
    data[4] = 2  # 64-bit
    data[5] = 1  # little endian
    data[16:18] = (2).to_bytes(2,'little')  # ET_EXEC
    data[18:20] = (62).to_bytes(2,'little') # x86_64
    data[0x18:0x20] = (0x400000).to_bytes(8,'little')
    p = tmp_path / 'a.out'
    p.write_bytes(bytes(data))
    res = analyze_file(p)
    assert any(m['name'] == 'ELF' for m in res['magics'])
    assert res['elf']['machine'] == 'x86_64'


def test_binary_info_detects_pe(tmp_path):
    data = bytearray(0x100)
    data[0:2] = b'MZ'
    data[0x3C:0x40] = (0x80).to_bytes(4,'little')
    data[0x80:0x84] = b'PE\x00\x00'
    data[0x84:0x86] = (0x8664).to_bytes(2,'little')
    data[0x86:0x88] = (3).to_bytes(2,'little')
    data[0x94:0x96] = (0xF0).to_bytes(2,'little')
    data[0x98:0x9A] = (0x20b).to_bytes(2,'little')
    data[0xA8:0xAC] = (0x1000).to_bytes(4,'little')
    p = tmp_path / 'a.exe'
    p.write_bytes(bytes(data))
    res = analyze_file(p)
    assert res['pe']['format'] == 'PE'
    assert res['pe']['machine'] == 'x86_64'


def test_binary_info_detects_macho(tmp_path):
    # Mach-O 64-bit little-endian
    import struct
    data = bytearray(32)
    data[0:4] = b'\xcf\xfa\xed\xfe'
    # cputype=x86_64(0x01000007), cpusub=3, filetype=EXECUTE(2), ncmds=16, sizeofcmds=1024, flags=0, reserved=0
    struct.pack_into('<IiiIIII', data, 4, 0x01000007, 3, 2, 16, 1024, 0, 0)
    p = tmp_path / 'a.macho'
    p.write_bytes(bytes(data))
    res = analyze_file(p)
    assert res['macho']['format'] == 'Mach-O'
    assert res['macho']['cpu_type'] == 'x86_64'
    assert res['macho']['filetype'] == 'EXECUTE'
