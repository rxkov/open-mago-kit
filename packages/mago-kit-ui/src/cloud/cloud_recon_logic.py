"""cloud_recon_logic — Multi-cloud asset discovery (AWS, GCP, Azure)."""

from __future__ import annotations

import json
import os
from typing import TYPE_CHECKING, Any

try:
    import boto3
except Exception:
    boto3 = None
try:
    import botocore
except Exception:
    botocore = None

if TYPE_CHECKING:
    pass


def enumerate_aws(profile: str = "default", regions: list[str] | None = None) -> dict[str, Any]:
    results: dict[str, Any] = {"provider": "aws", "profile": profile, "resources": {}, "findings": []}
    if not regions:
        regions = ["us-east-1", "us-west-2", "eu-west-1", "ap-southeast-1"]
    session = boto3.Session(profile_name=profile)
    iam = session.client("iam")
    print("[*] Enumerating AWS IAM...")
    try:
        users = iam.list_users()
        results["resources"]["iam_users"] = [u["UserName"] for u in users["Users"]]
    except Exception as e:
        results["findings"].append({"service": "iam", "error": str(e)})
    print("[*] Enumerating S3 buckets...")
    s3 = session.client("s3")
    try:
        buckets = s3.list_buckets()
        results["resources"]["s3_buckets"] = []
        for bucket in buckets["Buckets"]:
            bucket_name = bucket["Name"]
            try:
                policy = s3.get_bucket_policy(Bucket=bucket_name)
                results["findings"].append({"type": "S3_PUBLIC_POLICY", "bucket": bucket_name, "policy": json.loads(policy["Policy"])})
            except botocore.exceptions.ClientError:
                pass
            results["resources"]["s3_buckets"].append(bucket_name)
    except Exception as e:
        results["findings"].append({"service": "s3", "error": str(e)})
    print("[*] Enumerating EC2 security groups...")
    for region in regions:
        try:
            ec2 = session.client("ec2", region_name=region)
            sgs = ec2.describe_security_groups()
            results["resources"][f"ec2_sg_{region}"] = [{"name": sg["GroupName"], "id": sg["GroupId"]} for sg in sgs["SecurityGroups"]]
        except Exception as e:
            results["findings"].append({"service": f"ec2:{region}", "error": str(e)})
    print("[*] Checking for exposed Lambda endpoints...")
    lamb = session.client("lambda")
    try:
        functions = lamb.list_functions()
        results["resources"]["lambda_functions"] = [{"name": f["FunctionName"], "runtime": f["Runtime"]} for f in functions["Functions"]]
    except Exception as e:
        results["findings"].append({"service": "lambda", "error": str(e)})
    return results


def enumerate_gcp(project_id: str | None = None, services: list[str] | None = None) -> dict[str, Any]:
    results: dict[str, Any] = {"provider": "gcp", "project": project_id, "resources": {}, "findings": []}
    if not services:
        services = ["compute", "storage", "iam", "dns"]
    import importlib.util

    if importlib.util.find_spec("google.cloud.discovery") is None:
        print("[!] google-cloud-python required: pip install google-cloud")
        return results
    if not project_id:
        project_id = os.environ.get("GCP_PROJECT")
        if not project_id:
            print("[!] GCP_PROJECT not set")
            return results
    print(f"[*] Enumerating GCP project: {project_id}")
    for svc in services:
        try:
            if svc == "compute":
                try:
                    from google.cloud import compute_v1
                except ImportError:  # pragma: no cover
                    compute_v1 = None
                if compute_v1 is None:
                    raise ImportError("google-cloud-compute is required. Install with: pip install mago-kit[cloud]")

                client = compute_v1.InstancesClient()
                instances = client.list(project=project_id)
                results["resources"]["compute_instances"] = [{"name": i.name, "zone": i.zone.split("/")[-1]} for i in instances]
            elif svc == "storage":
                try:
                    from google.cloud import storage as gcs_storage
                except ImportError:  # pragma: no cover
                    gcs_storage = None
                if gcs_storage is None:
                    raise ImportError("google-cloud-storage is required. Install with: pip install mago-kit[cloud]")
                client = gcs_storage.Client(project=project_id)
                buckets = client.list_buckets()
                results["resources"]["storage_buckets"] = [b.name for b in buckets]
        except Exception as e:
            results["findings"].append({"service": svc, "error": str(e)})
    return results


def enumerate_azure(subscription_id: str | None = None, resource_group: str | None = None) -> dict[str, Any]:
    results: dict[str, Any] = {"provider": "azure", "subscription": subscription_id, "resource_group": resource_group, "resources": {}, "findings": []}
    try:
        try:
            from azure.identity import DefaultAzureCredential as DefaultAzureCredential
        except ImportError:  # pragma: no cover
            DefaultAzureCredential = None  # noqa: N806
        try:
            from azure.mgmt.resource import (
                ResourceManagementClient as ResourceManagementClient,
            )
        except ImportError:  # pragma: no cover
            ResourceManagementClient = None  # noqa: N806
        if DefaultAzureCredential is None or ResourceManagementClient is None:
            raise ImportError("Azure SDK is required. Install with: pip install mago-kit[cloud]")
    except ImportError:
        print("[!] azure-mgmt-resource required: pip install azure-mgmt-resource azure-identity")
        return results
    if not subscription_id:
        subscription_id = os.environ.get("AZURE_SUBSCRIPTION_ID")
        if not subscription_id:
            print("[!] AZURE_SUBSCRIPTION_ID not set")
            return results
    print(f"[*] Enumerating Azure subscription: {subscription_id}")
    try:
        credential = DefaultAzureCredential()
        client = ResourceManagementClient(credential, subscription_id)
        groups = [client.resource_groups.get(resource_group)] if resource_group else list(client.resource_groups.list())
        results["resources"]["resource_groups"] = [{"name": g.name, "location": g.location} for g in groups]
    except Exception as e:
        results["findings"].append({"service": "resource_groups", "error": str(e)})
    return results


def check_aws_secrets(profile: str = "default") -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    session = boto3.Session(profile_name=profile)
    secrets = session.client("secretsmanager")
    try:
        secret_list = secrets.list_secrets()
        for s in secret_list["SecretList"]:
            findings.append({"type": "SecretsManager", "name": s["Name"], "arn": s["ARN"]})
    except Exception:
        pass
    return findings


def check_s3_public_access(profile: str = "default") -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    session = boto3.Session(profile_name=profile)
    s3 = session.client("s3")
    try:
        buckets = s3.list_buckets()
        for bucket in buckets["Buckets"]:
            try:
                policy_status = s3.get_bucket_policy_status(Bucket=bucket["Name"])
                if policy_status["PolicyStatus"]["Status"] == "Public":
                    findings.append({"type": "S3_PUBLIC", "bucket": bucket["Name"], "arn": bucket.get("Arn")})
            except Exception:
                pass
    except Exception:
        pass
    return findings
