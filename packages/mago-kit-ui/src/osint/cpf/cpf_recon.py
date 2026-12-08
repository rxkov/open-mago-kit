#!/usr/bin/env python3
"""
cpf_recon.py — CPF OSINT Recon Pipeline
Validates CPF, extracts metadata, hits free Brazilian APIs in parallel, generates report.

Usage:
  python3 cpf_recon.py 465.885.368-01
  python3 cpf_recon.py 46588536801 --json
  python3 cpf_recon.py 465.885.368-01 --html --output /tmp/report.html

APIs used (all free):
  - Portal da Transparencia (CEIS, CNEP, CEPIM, servidores, BF)
  - Brasil.IO (socios de empresas)
  - JusBrasil (web search)
  - BrasilAPI (CPF lookup)

Env vars:
  PORTAL_TRANSPARENCIA_KEY  — free API key from portaldatransparencia.gov.br
  BRASIL_IO_TOKEN           — free token from brasil.io
  ALL_PROXY                 — SOCKS5 proxy for OPSEC (e.g. socks5h://localhost:9050)
"""

import argparse
import asyncio
import sys
from pathlib import Path

from osint.cpf.cpf_recon_core import OUTPUT_DISPATCH, STAGES, run_pipeline


def main():
    parser = argparse.ArgumentParser(description="CPF OSINT Recon Pipeline")
    parser.add_argument("cpf", help="CPF number (with or without formatting)")
    parser.add_argument("--json", action="store_const", const="json", dest="fmt", help="JSON output")
    parser.add_argument("--html", action="store_const", const="html", dest="fmt", help="HTML output")
    parser.add_argument("--output", "-o", help="Output file path")
    parser.set_defaults(fmt="markdown")
    args = parser.parse_args()
    report = asyncio.run(run_pipeline(args.cpf, STAGES))
    output = OUTPUT_DISPATCH[args.fmt](report)
    if args.output:
        Path(args.output).write_text(output, encoding="utf-8")
        print(f"Report saved to {args.output}", file=sys.stderr)
    else:
        print(output)


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
