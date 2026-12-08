#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/osint/cpf/cpf_stages_pt.py

Repository documentation for the Open MAGO Kit codebase.
"""

from osint.cpf.cpf_services import PORTAL_TRANSPARENCIA_BASE, _fetch_json, _pt_headers


async def stage_ceis(session, cpf):
    """CEIS — Cadastro de Empresas Inidoneas e Suspensas."""
    url = f"{PORTAL_TRANSPARENCIA_BASE}/ceis?cpfCnpj={cpf}"
    result = await _fetch_json(session, url, _pt_headers())
    has_data = isinstance(result["data"], list) and len(result["data"]) > 0
    return {
        "source": "Portal Transparencia — CEIS",
        "category": "sanctions",
        "hit": has_data,
        **result,
    }


async def stage_cnep(session, cpf):
    """CNEP — Cadastro Nacional de Empresas Punidas."""
    url = f"{PORTAL_TRANSPARENCIA_BASE}/cnep?cpfCnpj={cpf}"
    result = await _fetch_json(session, url, _pt_headers())
    has_data = isinstance(result["data"], list) and len(result["data"]) > 0
    return {
        "source": "Portal Transparencia — CNEP",
        "category": "sanctions",
        "hit": has_data,
        **result,
    }


async def stage_cepim(session, cpf):
    """CEPIM — Entidades Privadas Sem Fins Lucrativos Impedidas."""
    url = f"{PORTAL_TRANSPARENCIA_BASE}/cepim?cpfCnpj={cpf}"
    result = await _fetch_json(session, url, _pt_headers())
    has_data = isinstance(result["data"], list) and len(result["data"]) > 0
    return {
        "source": "Portal Transparencia — CEPIM",
        "category": "sanctions",
        "hit": has_data,
        **result,
    }


async def stage_servidores(session, cpf):
    """Federal public servants."""
    url = f"{PORTAL_TRANSPARENCIA_BASE}/servidores?cpf={cpf}"
    result = await _fetch_json(session, url, _pt_headers())
    has_data = isinstance(result["data"], list) and len(result["data"]) > 0
    return {
        "source": "Portal Transparencia — Servidores",
        "category": "government",
        "hit": has_data,
        **result,
    }


async def stage_bolsa_familia(session, cpf):
    """Bolsa Familia / Auxilio Brasil beneficiaries."""
    url = f"{PORTAL_TRANSPARENCIA_BASE}/bolsa-familia-disponivel-por-cpf-ou-nis?cpf={cpf}"
    result = await _fetch_json(session, url, _pt_headers())
    has_data = isinstance(result["data"], list) and len(result["data"]) > 0
    return {
        "source": "Portal Transparencia — Bolsa Familia",
        "category": "benefits",
        "hit": has_data,
        **result,
    }


async def stage_portal_transparencia_viagens(session, cpf):
    """Portal Transparencia — Government travel."""
    url = f"{PORTAL_TRANSPARENCIA_BASE}/viagens?cpfFavorecido={cpf}"
    result = await _fetch_json(session, url, _pt_headers())
    has_data = isinstance(result["data"], list) and len(result["data"]) > 0
    return {
        "source": "Portal Transparencia — Viagens",
        "category": "government",
        "hit": has_data,
        **result,
    }


async def stage_portal_transparencia_cartoes(session, cpf):
    """Portal Transparencia — Government credit card."""
    url = f"{PORTAL_TRANSPARENCIA_BASE}/cartoes?cpfPortador={cpf}"
    result = await _fetch_json(session, url, _pt_headers())
    has_data = isinstance(result["data"], list) and len(result["data"]) > 0
    return {
        "source": "Portal Transparencia — Cartao Pagamento",
        "category": "government",
        "hit": has_data,
        **result,
    }


async def stage_portal_transparencia_despesas(session, cpf):
    """Portal Transparencia — Government payments to CPF."""
    url = f"{PORTAL_TRANSPARENCIA_BASE}/despesas/por-favorecido?cpfCnpj={cpf}"
    result = await _fetch_json(session, url, _pt_headers())
    has_data = isinstance(result["data"], list) and len(result["data"]) > 0
    return {
        "source": "Portal Transparencia — Despesas",
        "category": "government",
        "hit": has_data,
        **result,
    }
