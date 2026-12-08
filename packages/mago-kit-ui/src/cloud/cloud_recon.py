#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/cloud/cloud_recon.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import argparse
from pathlib import Path

from cloud.cloud_recon_logic import (
    enumerate_aws,
    enumerate_azure,
    enumerate_gcp,
    export_json,
    print_results,
)

"""
cloud_recon.py — Cloud Reconnaissance Tool

Usage:
    python cloud-recon.py aws --profile default --regions us-east-1,eu-west-1
    python cloud-recon.py gcp --project my-project --services compute,storage
    python cloud-recon.py azure --subscription SubID --resource-group Prod
"""


def main() -> None:
    parser = argparse.ArgumentParser(description="Cloud Reconnaissance Tool")
    subparsers = parser.add_subparsers(dest="command", required=True)

    aws_parser = subparsers.add_parser("aws", help="AWS reconnaissance")
    aws_parser.add_argument("--profile", default="default")
    aws_parser.add_argument("--regions", nargs="+", default=["us-east-1"])
    aws_parser.add_argument("--output", "-o", help="Output JSON file")

    gcp_parser = subparsers.add_parser("gcp", help="GCP reconnaissance")
    gcp_parser.add_argument("--project", help="GCP project ID")
    gcp_parser.add_argument("--services", nargs="+", default=["compute", "storage"])
    gcp_parser.add_argument("--output", "-o", help="Output JSON file")

    azure_parser = subparsers.add_parser("azure", help="Azure reconnaissance")
    azure_parser.add_argument("--subscription", help="Azure subscription ID")
    azure_parser.add_argument("--resource-group", help="Specific resource group")
    azure_parser.add_argument("--output", "-o", help="Output JSON file")

    args = parser.parse_args()

    if args.command == "aws":
        results = enumerate_aws(profile=args.profile, regions=args.regions)
        print_results(results)
        if args.output:
            export_json(results, Path(args.output))
    elif args.command == "gcp":
        results = enumerate_gcp(project=args.project, services=args.services)
        print_results(results)
        if args.output:
            export_json(results, Path(args.output))
    elif args.command == "azure":
        results = enumerate_azure(subscription_id=args.subscription, resource_group=args.resource_group)
        print_results(results)
        if args.output:
            export_json(results, Path(args.output))


if __name__ == "__main__":
    main()
