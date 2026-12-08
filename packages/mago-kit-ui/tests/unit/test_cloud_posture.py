"""
Module: packages/mago-kit-ui/tests/unit/test_cloud_posture.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from cloud.posture import scan_config


def test_s3_public_and_unencrypted_detected():
    cfg = {
        "provider": "aws",
        "s3_buckets": [
            {"name": "public-bucket", "acl_public": True, "encryption": None},
            {"name": "ok-bucket", "acl_public": False, "encryption": "AES256"},
        ],
    }
    findings = scan_config(cfg)
    rules = {(f.rule_id, f.resource) for f in findings}
    assert ("AWS_S3_PUBLIC_ACL", "s3://public-bucket") in rules
    assert ("AWS_S3_UNENCRYPTED", "s3://public-bucket") in rules
    assert not any(r == "s3://ok-bucket" and rid == "AWS_S3_PUBLIC_ACL" for rid, r in rules)


def test_security_group_open_ingress_detected():
    cfg = {
        "provider": "aws",
        "security_groups": [
            {"id": "sg-1", "ingress": [{"cidr": "0.0.0.0/0", "port": 22, "protocol": "tcp"}]},
            {"id": "sg-2", "ingress": [{"cidr": "10.0.0.0/8", "port": 22, "protocol": "tcp"}]},
        ],
    }
    findings = scan_config(cfg)
    assert any(f.rule_id == "AWS_SG_OPEN_INGRESS" and f.resource == "sg-1" for f in findings)
    assert not any(f.rule_id == "AWS_SG_OPEN_INGRESS" and f.resource == "sg-2" for f in findings)


def test_iam_wildcard_and_cloudtrail_disabled():
    cfg = {
        "provider": "aws",
        "iam_policies": [{"name": "adminish", "document": {"Statement": [{"Effect": "Allow", "Action": "*", "Resource": "*"}]}}],
        "cloudtrail": {"enabled": False, "multi_region": False},
    }
    findings = scan_config(cfg)
    rules = {f.rule_id for f in findings}
    assert "AWS_IAM_WILDCARD_POLICY" in rules
    assert "AWS_CLOUDTRAIL_DISABLED" in rules
