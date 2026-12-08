"""cpf_recon_core — Report formatters (markdown, HTML) and stage list."""

import json

from osint.cpf.cpf_services import run_pipeline
from osint.cpf.cpf_stages_brasil import (
    stage_brasil_io_socios,
    stage_brasilapi_cpf,
    stage_brasilapi_cvm,
    stage_casa_dos_dados,
    stage_receita_cpf,
)
from osint.cpf.cpf_stages_judicial import (
    stage_consulta_socio,
    stage_escavador,
    stage_jusbrasil,
    stage_protestos_cenprot,
    stage_sintegra,
    stage_tjsp_esaj,
    stage_trf3,
)
from osint.cpf.cpf_stages_pt import (
    stage_bolsa_familia,
    stage_ceis,
    stage_cepim,
    stage_cnep,
    stage_portal_transparencia_cartoes,
    stage_portal_transparencia_despesas,
    stage_portal_transparencia_viagens,
    stage_servidores,
)

__all__ = ["OUTPUT_DISPATCH", "STAGES", "run_pipeline", "to_html", "to_markdown"]

STAGES = [
    stage_ceis,
    stage_cnep,
    stage_cepim,
    stage_servidores,
    stage_bolsa_familia,
    stage_portal_transparencia_viagens,
    stage_portal_transparencia_cartoes,
    stage_portal_transparencia_despesas,
    stage_brasil_io_socios,
    stage_casa_dos_dados,
    stage_consulta_socio,
    stage_brasilapi_cpf,
    stage_brasilapi_cvm,
    stage_receita_cpf,
    stage_escavador,
    stage_jusbrasil,
    stage_tjsp_esaj,
    stage_trf3,
    stage_protestos_cenprot,
    stage_sintegra,
]


def to_markdown(report: dict) -> str:
    meta = report["meta"]
    summary = report["summary"]
    lines = [
        f"# CPF OSINT Recon — {meta['cpf']}",
        "",
        f"**Date:** {report['timestamp']}",
        f"**Duration:** {report['duration_ms']}ms",
        f"**Region:** {meta['fiscal_region']} (digit {meta['fiscal_digit']})",
        f"**Exposure:** {summary['exposure_level']}",
        "",
        "## Results",
        "",
        "| Source | Category | Status | Hit |",
        "|--------|----------|--------|-----|",
    ]
    lines.extend(f"| {s['source']} | {s.get('category', '-')} | {s['status']} | {'YES' if s['hit'] else 'no'} |" for s in report["stages"])
    hits = list(filter(lambda s: s["hit"], report["stages"]))
    if hits:
        lines.extend(["", "## Hits (Exposure Details)", ""])
        for h in hits:
            lines.append(f"### {h['source']}")
            lines.append(f"```json\n{json.dumps(h['data'], indent=2, ensure_ascii=False)}\n```")
    lines.extend(["", "## Blocked Sources", ""])
    blocked = list(filter(lambda s: s.get("status") in (401, 403, 503, "error"), report["stages"]))
    lines.extend(f"- **{s['source']}** — {s['status']}: {(s.get('raw') or '')[:100]}" for s in blocked)
    lines.extend(
        [
            "",
            "---",
            f"*osint-toolkit | {summary['total_stages']} stages | {summary['hits']} hits | {summary['clean']} clean | {summary['blocked']} blocked*",
        ]
    )
    return "\n".join(lines)


def to_html(report: dict) -> str:
    meta = report["meta"]
    summary = report["summary"]
    exposure_color = "#e74c3c" if summary["exposure_level"] == "EXPOSED" else "#2ecc71"
    stage_rows = "\n".join(
        (
            f'<tr><td>{s["source"]}</td><td>{s.get("category", "-")}</td><td>{s["status"]}</td><td style="color:{"#e74c3c" if s["hit"] else "#2ecc71"}">{"HIT" if s["hit"] else "clean"}</td></tr>'
        )
        for s in report["stages"]
    )
    hits = list(filter(lambda s: s["hit"], report["stages"]))
    hit_blocks = "\n".join(
        (
            f'<div style="background:#1a1a2e;border-left:3px solid #e74c3c;padding:1rem;margin:0.5rem 0;border-radius:0 4px 4px 0"><strong style="color:#e74c3c">{h["source"]}</strong><pre style="color:#c5cdd8;font-size:0.75rem;margin-top:0.5rem;overflow-x:auto">{json.dumps(h["data"], indent=2, ensure_ascii=False)}</pre></div>'
        )
        for h in hits
    )
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>CPF Recon — {meta["cpf"]}</title>
<style>
:root {{ --bg:#0a0e14; --surface:#111820; --border:#1e2a38; --text:#c5cdd8; --dim:#6b7a8d; --accent:#5b8fb9; }} * {{ margin:0; padding:0; box-sizing:border-box; }} body {{ font-family:'SF Mono','Fira Code',monospace; background:var(--bg); color:var(--text); padding:2rem; max-width:900px; margin:0 auto; line-height:1.6; }}
h1 {{ color:var(--accent); font-size:1.3rem; }} h2 {{ color:var(--accent); font-size:0.9rem; margin:2rem 0 0.5rem; border-bottom:1px solid var(--border); padding-bottom:0.3rem; text-transform:uppercase; letter-spacing:0.1em; }}
.meta {{ color:var(--dim); font-size:0.75rem; margin:0.3rem 0 1.5rem; }} .cards {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:0.8rem; margin:1rem 0; }}
.card {{ background:var(--surface); border:1px solid var(--border); border-radius:4px; padding:0.7rem; }} .card .label {{ color:var(--dim); font-size:0.6rem; text-transform:uppercase; letter-spacing:0.1em; }} .card .val {{ font-size:1rem; margin-top:0.2rem; }}
table {{ width:100%; border-collapse:collapse; margin:0.5rem 0; font-size:0.78rem; }} th {{ text-align:left; color:var(--dim); padding:0.4rem 0.5rem; border-bottom:1px solid var(--border); font-size:0.65rem; text-transform:uppercase; }}
td {{ padding:0.4rem 0.5rem; border-bottom:1px solid rgba(30,42,56,0.4); }} tr:hover {{ background:rgba(91,143,185,0.05); }}
.footer {{ margin-top:2rem; border-top:1px solid var(--border); padding-top:0.8rem; color:var(--dim); font-size:0.65rem; text-align:center; }}
</style>
</head>
<body>
<h1>CPF OSINT RECON</h1>
<div class="meta">{meta["cpf"]} | {report["timestamp"][:19]}Z | {report["duration_ms"]}ms | {summary["total_stages"]} stages</div>
<div class="cards"><div class="card"><div class="label">CPF</div><div class="val">{meta["cpf"]}</div></div><div class="card"><div class="label">Checksum</div><div class="val" style="color:#2ecc71">Valid</div></div><div class="card"><div class="label">Region</div><div class="val">{meta["fiscal_region"]} ({meta["fiscal_digit"]})</div></div><div class="card"><div class="label">Exposure</div><div class="val" style="color:{exposure_color}">{summary["exposure_level"]}</div></div></div>
<h2>Stage Results</h2>
<table><thead><tr><th>Source</th><th>Category</th><th>HTTP</th><th>Result</th></tr></thead><tbody>{stage_rows}</tbody></table>
{"<h2>Exposure Details</h2>" + hit_blocks if hits else ""}
<div class="footer">osint-toolkit | cpf_recon.py | {summary["hits"]} hits / {summary["clean"]} clean / {summary["blocked"]} blocked</div>
</body>
</html>"""


OUTPUT_DISPATCH = {"json": lambda r: json.dumps(r, indent=2, ensure_ascii=False), "markdown": to_markdown, "html": to_html}
