"""
oauth-redirect-validator — OAuth redirect_uri validation flaws (CLI).
"""

import argparse
import json
from pathlib import Path

from core.config import tmp_dir
from web.oauth.oauth_redirect_validator_logic import OAuthRedirectValidator


def main() -> None:
    parser = argparse.ArgumentParser(description="oauth-redirect-validator T1556")
    parser.add_argument("--client-id", required=True)
    parser.add_argument("--base-redirect", required=True, help="Registered callback URL")
    parser.add_argument("--output", type=Path, default=tmp_dir() / "oauth-redirect")
    args = parser.parse_args()
    v = OAuthRedirectValidator(args.client_id, args.base_redirect, args.output)
    findings = v.run()
    print(json.dumps(findings, indent=2))


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
