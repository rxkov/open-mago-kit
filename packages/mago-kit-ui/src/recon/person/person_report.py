#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/recon/person/person_report.py

Repository documentation for the Open MAGO Kit codebase.
"""

import json
from datetime import datetime

from recon.person import person_sources


def generate_report():
    """Generate markdown report."""
    report = []
    report.append("# RECON — Person Digital Exposure Audit")
    report.append(f"**Data:** {datetime.now().strftime('%Y-%m-%d %H:%M UTC')}")
    report.append(f"**Email:** {person_sources.TARGET_EMAIL}")
    report.append(f"**Nome:** {person_sources.TARGET_NAME}")
    report.append(f"**Usernames testados:** {', '.join(person_sources.TARGET_USERNAMES)}")
    report.append("")

    report.append("## Perfis Encontrados")
    report.append("")
    if person_sources.results["profiles_found"]:
        report.append("| Plataforma | Username | URL | HTTP | Snippet |")
        report.append("|-----------|----------|-----|------|---------|")
        for p in person_sources.results["profiles_found"]:
            snippet = p.get("snippet", "")[:80].replace("|", "\\|").replace("\n", " ")
            report.append(f"| {p['platform']} | {p['username']} | {p['url']} | {p['status']} | {snippet} |")
    else:
        report.append("Nenhum perfil confirmado encontrado.")
    report.append("")

    report.append("## Wayback Machine — Perfis Arquivados")
    report.append("")
    if person_sources.results["wayback_hits"]:
        report.append("| URL | Snapshots | Primeiro | Ultimo |")
        report.append("|-----|-----------|----------|--------|")
        for h in person_sources.results["wayback_hits"]:
            report.append(f"| {h['url']} | {h['count']} | {h['first']} | {h['last']} |")
            for snap in h.get("snapshots", []):
                report.append(f"|   | snapshot | {snap[0]} | status {snap[1]} |")
    else:
        report.append("Nenhum perfil arquivado encontrado.")
    report.append("")

    report.append("## Breach & Leak Check")
    report.append("")
    for b in person_sources.results["breach_data"]:
        source = b.get("source", "?")
        report.append(f"### {source}")
        report.append("```json")
        report.append(json.dumps(b, indent=2, default=str)[:2000])
        report.append("```")
        report.append("")

    report.append("## Resumo")
    report.append("")
    report.append(f"- **Perfis confirmados:** {len(person_sources.results['profiles_found'])}")
    report.append(f"- **Perfis arquivados (Wayback):** {len(person_sources.results['wayback_hits'])}")
    report.append(f"- **Breaches encontrados:** {sum(1 for b in person_sources.results['breach_data'] if b.get('status') == 'found')}")
    report.append(f"- **Erros:** {len(person_sources.results['errors'])}")
    report.append("")

    if person_sources.results["errors"]:
        report.append("## Erros")
        report.append("")
        for e in person_sources.results["errors"][:20]:
            report.append(f"- {e}")

    return "\n".join(report)
