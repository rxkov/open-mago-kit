"""TCP connect ping (nmap -PS inspired, native)."""
from __future__ import annotations

import socket
import time
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def tcp_ping(host: str, port: int = 443, timeout: float = 2.0) -> dict[str, Any]:
    start=time.time()
    try:
        with socket.create_connection((host, port), timeout=timeout):
            ms = round((time.time()-start)*1000,2)
            return {'host':host,'port':port,'open':True,'latency_ms':ms}
    except Exception as e:
        ms = round((time.time()-start)*1000,2)
        return {'host':host,'port':port,'open':False,'latency_ms':ms,'error':str(e)}


class TCPPing(ToolBase):
    def meta(self)->ToolMeta:
        return ToolMeta(name='tcp_ping', description='TCP connect check/latency probe', input_types=['host','ip','domain'], category='network', mode='active', credit_cost=2)
    def execute(self, target:str, flags: list[str] | None = None)->ToolResult:
        flags = ToolBase.normalize_flags(flags)
        port=int(next((f.split('=',1)[1] for f in flags if f.startswith('--port=')),'443'))
        res=tcp_ping(target, port=port)
        return ToolResult(score=100 if res['open'] else 0, flags=['tcp_ping'], data=res, report={'findings':[res]})

if __name__=='__main__':  # pragma: no cover
    TCPPing().main()
