#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/osint/cpf/cpf_services.py

Repository documentation for the Open MAGO Kit codebase.
"""


import asyncio
import json
import os
from datetime import UTC, datetime

import aiohttp

try:
    from aiohttp_socks import ProxyConnector

    HAS_PROXY = True
except ImportError:
    HAS_PROXY = False

from core.consts import USER_AGENT as UA
from osint.cpf.cpf_lookup import validate_cpf

# -- Config -------------------------------------------------------------------

PORTAL_TRANSPARENCIA_BASE = "https://api.portaldatransparencia.gov.br/api-de-dados"
BRASIL_IO_BASE = "https://brasil.io/api/dataset/socios-brasil/socios"
BRASIL_API_BASE = "https://brasilapi.com.br/api"

TIMEOUT = aiohttp.ClientTimeout(total=15)


# -- OPSEC Session ------------------------------------------------------------


def _make_session(**kwargs):
    proxy = os.environ.get("ALL_PROXY", "")
    connector = ProxyConnector.from_url(proxy) if proxy and HAS_PROXY else None
    headers = {"User-Agent": UA}
    return aiohttp.ClientSession(connector=connector, headers=headers, timeout=TIMEOUT, **kwargs)


# -- Fetch Helpers ------------------------------------------------------------


async def _fetch_json(session, url, headers=None):
    try:
        async with session.get(url, headers=headers or {}) as r:
            body = await r.text()
            data = json.loads(body) if r.status == 200 else None
            return {"status": r.status, "data": data, "raw": body[:500] if r.status != 200 else None}
    except Exception as e:
        return {"status": "error", "data": None, "raw": str(e)}


async def _fetch_html(session, url, headers=None):
    try:
        async with session.get(url, headers=headers or {}) as r:
            text = await r.text()
            return {"status": r.status, "html": text[:3000], "full_length": len(text)}
    except Exception as e:
        return {"status": "error", "html": str(e), "full_length": 0}


def _pt_headers():
    key = os.environ.get("PORTAL_TRANSPARENCIA_KEY", "")
    return {"chave-api-dados": key} if key else {}


# -- Pipeline Runner ----------------------------------------------------------


async def run_pipeline(cpf_raw: str, stages: list) -> dict:
    meta = validate_cpf(cpf_raw)
    if not meta["valid"]:
        return {"meta": meta, "stages": [], "error": "Invalid CPF"}
    cpf = meta["cpf_raw"]
    ts_start = datetime.now(UTC)
    async with _make_session() as session:
        results = await asyncio.gather(
            *[stage(session, cpf) for stage in stages],
            return_exceptions=True,
        )
    stage_results = []
    for r in results:
        if isinstance(r, Exception):
            stage_results.append({"source": "unknown", "status": "exception", "data": str(r), "hit": False})
        else:
            stage_results.append(r)
    ts_end = datetime.now(UTC)
    duration_ms = int((ts_end - ts_start).total_seconds() * 1000)
    hits = list(filter(lambda s: s.get("hit"), stage_results))
    clean = list(filter(lambda s: not s.get("hit") and s.get("status") == 200, stage_results))
    blocked = list(filter(lambda s: s.get("status") in (401, 403, 503, "error"), stage_results))
    return {
        "meta": meta,
        "timestamp": ts_start.isoformat(),
        "duration_ms": duration_ms,
        "summary": {
            "total_stages": len(stage_results),
            "hits": len(hits),
            "clean": len(clean),
            "blocked": len(blocked),
            "exposure_level": "EXPOSED" if hits else "CLEAN",
        },
        "stages": stage_results,
    }
