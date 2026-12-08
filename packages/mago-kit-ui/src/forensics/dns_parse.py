"""Native DNS wire-message parser (header/question/answer records)."""
from __future__ import annotations

import base64
import struct
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

QTYPE = {1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 12: 'PTR', 15: 'MX', 16: 'TXT', 28: 'AAAA', 65: 'HTTPS', 257: 'CAA'}
QCLASS = {1: 'IN'}


def _read_name(msg: bytes, offset: int) -> tuple[str, int]:
    labels: list[str] = []
    jumped = False
    end = offset
    seen: set[int] = set()
    while True:
        if offset >= len(msg):
            break
        length = msg[offset]
        if length == 0:
            if not jumped:
                end = offset + 1
            break
        if (length & 0xC0) == 0xC0:
            if offset + 1 >= len(msg):
                break
            ptr = ((length & 0x3F) << 8) | msg[offset + 1]
            if ptr in seen:
                break
            seen.add(ptr)
            if not jumped:
                end = offset + 2
            offset = ptr
            jumped = True
            continue
        offset += 1
        if offset + length > len(msg):
            break
        label = msg[offset:offset + length].decode('utf-8', errors='replace')
        labels.append(label)
        offset += length
        if not jumped:
            end = offset
    return '.'.join(labels), end


def _read_rdata(msg: bytes, rtype: int, rdata: bytes, offset: int) -> Any:
    if rtype in (1,) and len(rdata) == 4:
        return '.'.join(str(b) for b in rdata)
    if rtype == 28 and len(rdata) == 16:
        parts = [rdata[i:i+2].hex() for i in range(0, 16, 2)]
        return ':'.join(parts)
    if rtype in (2, 5, 12):
        name, _ = _read_name(msg, offset)
        return name
    if rtype == 15 and len(rdata) >= 3:
        pref = struct.unpack('!H', rdata[:2])[0]
        name, _ = _read_name(msg, offset + 2)
        return {'preference': pref, 'exchange': name}
    if rtype == 16:
        texts = []
        i = 0
        while i < len(rdata):
            ln = rdata[i]
            i += 1
            texts.append(rdata[i:i+ln].decode('utf-8', errors='replace'))
            i += ln
        return texts
    if rtype == 6:
        mname, off2 = _read_name(msg, offset)
        rname, off3 = _read_name(msg, off2)
        if off3 + 20 <= len(msg):
            serial, refresh, retry, expire, minimum = struct.unpack('!IIIII', msg[off3:off3+20])
            return {'mname': mname, 'rname': rname, 'serial': serial, 'refresh': refresh, 'retry': retry, 'expire': expire, 'minimum': minimum}
        return {'mname': mname, 'rname': rname}
    return base64.b64encode(rdata).decode()


def parse_dns_message(msg: bytes) -> dict[str, Any]:
    if len(msg) < 12:
        raise ValueError('DNS message too short')
    tid, flags, qd, an, ns, ar = struct.unpack('!HHHHHH', msg[:12])
    off = 12
    questions = []
    for _ in range(qd):
        name, off = _read_name(msg, off)
        if off + 4 > len(msg):
            break
        qtype, qclass = struct.unpack('!HH', msg[off:off+4])
        off += 4
        questions.append({'name': name, 'type': QTYPE.get(qtype, qtype), 'class': QCLASS.get(qclass, qclass)})

    def parse_rrs(count: int, off: int) -> tuple[list[dict[str, Any]], int]:
        items = []
        for _ in range(count):
            name, off = _read_name(msg, off)
            if off + 10 > len(msg):
                break
            rtype, rclass, ttl, rdlen = struct.unpack('!HHIH', msg[off:off+10])
            off += 10
            rdata = msg[off:off+rdlen]
            value = _read_rdata(msg, rtype, rdata, off)
            off += rdlen
            items.append({'name': name, 'type': QTYPE.get(rtype, rtype), 'class': QCLASS.get(rclass, rclass), 'ttl': ttl, 'rdlength': rdlen, 'data': value})
        return items, off

    answers, off = parse_rrs(an, off)
    authorities, off = parse_rrs(ns, off)
    additionals, off = parse_rrs(ar, off)
    return {
        'id': tid,
        'flags': {
            'qr': bool(flags & 0x8000),
            'opcode': (flags >> 11) & 0xF,
            'aa': bool(flags & 0x0400),
            'tc': bool(flags & 0x0200),
            'rd': bool(flags & 0x0100),
            'ra': bool(flags & 0x0080),
            'rcode': flags & 0x000F,
            'raw': flags,
        },
        'counts': {'qd': qd, 'an': an, 'ns': ns, 'ar': ar},
        'questions': questions,
        'answers': answers,
        'authorities': authorities,
        'additionals': additionals,
    }


class DnsParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name='dns_parse',
            description='Parse DNS wire message bytes (header/questions/answers/RRs)',
            input_types=['path', 'file', 'hex', 'base64'],
            category='net',
            mode='passive',
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        raw: bytes
        p = Path(target).expanduser()
        if p.exists() and p.is_file():
            raw = p.read_bytes()
        elif '--hex' in flags or all(c in '0123456789abcdefABCDEF \n' for c in target.strip()):
            raw = bytes.fromhex(target.strip().replace(' ', '').replace('\n', ''))
        else:
            raw = base64.b64decode(target.strip() + '===')
        try:
            res = parse_dns_message(raw)
        except Exception as e:
            return ToolResult(score=0, flags=['dns_parse'], data={'error': str(e)}, error=str(e))
        return ToolResult(score=100, flags=['dns_parse'], data=res, report={'findings': res.get('answers', [])})


if __name__ == '__main__':  # pragma: no cover
    DnsParse().main()
