#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/osint/cpf/cpf_stages_judicial.py

Repository documentation for the Open MAGO Kit codebase.
"""

from osint.cpf.cpf_lookup import format_cpf
from osint.cpf.cpf_services import _fetch_html


async def stage_escavador(session, cpf):
    """Escavador — Diarios Oficiais mentions."""
    cpf_fmt = format_cpf(cpf)
    url = f"https://www.escavador.com/sobre/pessoa/{cpf_fmt}"
    result = await _fetch_html(session, url)
    has_data = result["status"] == 200 and "Nenhum resultado" not in result["html"]
    import re

    name_match = re.search(r"<h1[^>]*>([^<]+)</h1>", result["html"]) if has_data else None
    return {
        "source": "Escavador — Diarios Oficiais",
        "category": "judicial",
        "hit": has_data and name_match is not None,
        "status": result["status"],
        "data": {"name": name_match.group(1).strip()} if name_match else None,
        "manual_url": url,
    }


async def stage_jusbrasil(session, cpf):
    """JusBrasil — Process search."""
    cpf_fmt = format_cpf(cpf)
    url = f"https://www.jusbrasil.com.br/consulta-processual/busca?q={cpf_fmt}"
    result = await _fetch_html(session, url)
    has_results = result["status"] == 200 and "resultado" in result["html"].lower()
    return {
        "source": "JusBrasil — Processos",
        "category": "judicial",
        "hit": has_results and "nenhum resultado" not in result["html"].lower(),
        "status": result["status"],
        "data": None,
        "manual_url": url,
    }


async def stage_protestos_cenprot(session, cpf):
    """CENPROT SP — Protestos (debts)."""
    url = "https://www.protestosp.com.br/consulta-de-protesto"
    result = await _fetch_html(session, url)
    return {
        "source": "CENPROT SP — Protestos",
        "category": "credit",
        "hit": False,
        "status": result["status"],
        "data": None,
        "note": "Requires CAPTCHA. Manual lookup for SP region.",
        "manual_url": url,
    }


async def stage_tjsp_esaj(session, cpf):
    """TJSP eSAJ — Court cases in Sao Paulo."""
    url = f"https://esaj.tjsp.jus.br/cpopg/search.do?conversationId=&dadosConsulta.localPesquisa.cdLocal=-1&cbPesquisa=DOCPARTE&dadosConsulta.tipoNuProcesso=UNIFICADO&dadosConsulta.valorConsulta={cpf}&uuidCaptcha=&vlCaptcha="
    result = await _fetch_html(session, url)
    has_results = result["status"] == 200 and "Nenhum processo" not in result["html"]
    import re

    process_matches = re.findall(r"(\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4})", result["html"]) if has_results else []
    return {
        "source": "TJSP eSAJ — Processos 1o Grau",
        "category": "judicial",
        "hit": len(process_matches) > 0,
        "status": result["status"],
        "data": {"processes": process_matches[:10]} if process_matches else None,
        "manual_url": "https://esaj.tjsp.jus.br/cpopg/open.do",
    }


async def stage_trf3(session, cpf):
    """TRF3 — Federal court (SP/MS region)."""
    url = "https://pje1g.trf3.jus.br/pje/ConsultaPublica/DetalheProcessoConsultaPublica/listView.seam"
    result = await _fetch_html(session, url)
    return {
        "source": "TRF3 — Justica Federal SP/MS",
        "category": "judicial",
        "hit": False,
        "status": result["status"],
        "data": None,
        "note": "PJe requires interactive search. Manual lookup.",
        "manual_url": "https://pje1g.trf3.jus.br/pje/ConsultaPublica/listView.seam",
    }


async def stage_consulta_socio(session, cpf):
    """ConsultaSocio.com — Partner lookup."""
    cpf_fmt = format_cpf(cpf)
    url = f"https://www.consultasocio.com/q/sa/{cpf_fmt}"
    result = await _fetch_html(session, url)
    import re

    name_match = re.search(r"<h1[^>]*>([^<]+)</h1>", result["html"]) if result["status"] == 200 else None
    company_matches = re.findall(r'<a[^>]*href="/q/cn/[^"]*"[^>]*>([^<]+)</a>', result["html"]) if result["status"] == 200 else []
    has_data = name_match is not None or len(company_matches) > 0
    return {
        "source": "ConsultaSocio.com",
        "category": "corporate",
        "hit": has_data,
        "status": result["status"],
        "data": {
            "name": name_match.group(1).strip() if name_match else None,
            "companies": company_matches[:10] if company_matches else [],
        }
        if has_data
        else None,
        "manual_url": url,
    }


async def stage_sintegra(session, cpf):
    """SINTEGRA — ICMS taxpayer (state-level)."""
    url = "http://www.sintegra.gov.br/"
    result = await _fetch_html(session, url)
    return {
        "source": "SINTEGRA — Contribuintes ICMS",
        "category": "tax",
        "hit": False,
        "status": result["status"],
        "data": None,
        "note": "CNPJ-only lookup. CPF not directly searchable.",
        "manual_url": url,
    }
