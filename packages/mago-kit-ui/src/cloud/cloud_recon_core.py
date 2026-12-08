"""cloud_recon_core — Cloud recon orchestration and output helpers."""

from __future__ import annotations

import json
from typing import Any

from cloud.cloud_recon_logic import enumerate_aws, enumerate_azure, enumerate_gcp

__all__ = [
    "enumerate_aws",
    "enumerate_azure",
    "enumerate_gcp",
    "export_json",
    "print_results",
]


def export_json(data: dict[str, Any], filename) -> None:
    filename.write_text(json.dumps(data, indent=2, default=str) + "\n")
    print(f"[+] Results saved to {filename}")


def print_results(data: dict[str, Any]) -> None:
    print(f"\n[*] Provider: {data['provider'].upper()}\n[*] Resources found:")
    for key, val in data.get("resources", {}).items():
        count = len(val) if isinstance(val, list) else "N/A"
        print(f"  {key}: {count}")
    if data.get("findings"):
        print("\n[!] Security findings:")
        for f in data["findings"]:
            print(f"  [{f.get('type', f.get('service', 'unknown'))}] {f}")
