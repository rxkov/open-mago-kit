#!/usr/bin/env python3
"""oidc-trust-mapper — Render OIDC federation trust chains (T1556 + T1199)

Usage: python3 oidc_trust_mapper.py --workflow <path>
"""

import argparse
import json
from pathlib import Path

from core.config import tmp_dir
from web.oidc_trust_mapper_core import OIDCTrustMapper


def main():
    parser = argparse.ArgumentParser(description="oidc-trust-mapper T1556+T1199")
    parser.add_argument("--workflow", help="GitHub Actions workflow .yml path")
    parser.add_argument("--output", type=Path, default=tmp_dir() / "oidc-mapper")
    args = parser.parse_args()
    mapper = OIDCTrustMapper(workflow_file=args.workflow, output_dir=args.output)
    findings = mapper.run()
    print(json.dumps(findings, indent=2))


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
