#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/osint/cpf/cpf_stages_brasil.py

Repository documentation for the Open MAGO Kit codebase.
"""

from osint.cpf.cpf_services import (
    BRASIL_API_BASE,
    BRASIL_IO_BASE,
    TIMEOUT,
    _fetch_html,
    _fetch_json,
)


async def stage_brasil_io_socios(session, cpf):
    """Brasil.IO — company partners (QSA)."""
    import os

    token = os.environ.get("BRASIL_IO_TOKEN", "")
    url = f"{BRASIL_IO_BASE}/data/?cpf_cnpj_socio={cpf}"
    headers = {"Authorization": f"Token {token}"} if token else {}
    result = await _fetch_json(session, url, headers)
    results_list = (result.get("data") or {}).get("results", [])
    has_data = len(results_list) > 0
    return {
        "source": "Brasil.IO — Socios",
        "category": "corporate",
        "hit": has_data,
        "status": result["status"],
        "data": results_list if has_data else None,
        "raw": result.get("raw"),
    }


async def stage_brasilapi_cpf(session, cpf):
    """BrasilAPI — CPF lookup."""
    url = f"{BRASIL_API_BASE}/cpf/v1/{cpf}"
    result = await _fetch_json(session, url)
    return {
        "source": "BrasilAPI — CPF",
        "category": "identity",
        "hit": result["status"] == 200,
        **result,
    }


async def stage_brasilapi_cvm(session, cpf):
    """BrasilAPI — CVM participants (securities market)."""
    url = f"{BRASIL_API_BASE}/cvm/participantes/v1/{cpf}"
    result = await _fetch_json(session, url)
    return {
        "source": "BrasilAPI — CVM",
        "category": "financial",
        "hit": result["status"] == 200,
        **result,
    }


async def stage_receita_cpf(session, cpf):
    """Receita Federal — CPF situacao cadastral (needs CAPTCHA)."""
    url = "https://servicos.receita.fazenda.gov.br/servicos/cpf/consultasituacao/consultapublica.asp"
    result = await _fetch_html(session, url)
    return {
        "source": "Receita Federal — CPF Status",
        "category": "identity",
        "hit": False,
        "status": result["status"],
        "data": None,
        "note": "Requires hCaptcha. Manual lookup required.",
        "manual_url": f"{url}",
    }


async def stage_casa_dos_dados(session, cpf):
    """Casa dos Dados — CNPJ by partner CPF."""
    url = "https://api.casadosdados.com.br/v2/public/cnpj/search"
    payload = {"query": {"termo": [cpf], "socio.cpf_cnpj": [cpf]}, "range": {}, "extras": {}}
    try:
        async with session.post(url, json=payload, timeout=TIMEOUT) as r:
            if r.status == 200:
                data = await r.json()
                items = data.get("data", {}).get("cnpj", [])
                return {
                    "source": "Casa dos Dados — CNPJ por Socio",
                    "category": "corporate",
                    "hit": len(items) > 0,
                    "status": 200,
                    "data": items[:10] if items else None,
                }
            body = await r.text()
            return {
                "source": "Casa dos Dados — CNPJ por Socio",
                "category": "corporate",
                "hit": False,
                "status": r.status,
                "data": None,
                "raw": body[:300],
            }
    except Exception as e:
        return {"source": "Casa dos Dados — CNPJ por Socio", "category": "corporate", "hit": False, "status": "error", "data": str(e)}
