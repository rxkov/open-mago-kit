"""
Module: packages/mago-kit-ui/tests/unit/test_dns_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import struct

from forensics.dns_parse import parse_dns_message


def _enc_name(name: str) -> bytes:
    out = b''
    for label in name.split('.'):
        b = label.encode()
        out += bytes([len(b)]) + b
    return out + b'\x00'


def test_parse_dns_message_parses_a_response():
    # header: id=0x1234, flags=0x8180 (response, rd, ra, noerror), qd=1, an=1
    msg = struct.pack('!HHHHHH', 0x1234, 0x8180, 1, 1, 0, 0)
    msg += _enc_name('example.com') + struct.pack('!HH', 1, 1)  # Q A IN
    msg += _enc_name('example.com') + struct.pack('!HHIH', 1, 1, 300, 4) + b'\x01\x02\x03\x04'
    res = parse_dns_message(msg)
    assert res['id'] == 0x1234
    assert res['flags']['qr'] is True
    assert res['flags']['rcode'] == 0
    assert res['questions'][0]['name'] == 'example.com'
    assert res['answers'][0]['type'] == 'A'
    assert res['answers'][0]['data'] == '1.2.3.4'
