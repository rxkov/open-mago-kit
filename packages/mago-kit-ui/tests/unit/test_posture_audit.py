"""
Module: packages/mago-kit-ui/tests/unit/test_posture_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

import json

from cloud.posture_audit import PostureAudit


def test_posture_audit(tmp_path):
    cfg = {
        "provider": "aws",
        "s3_buckets": [{"name": "pub", "acl_public": True, "encryption": False}],
        "security_groups": [{"id": "sg-1", "ingress": [{"cidr": "0.0.0.0/0", "port": 22, "protocol": "tcp"}]}],
        "iam_policies": [{"name": "admin", "document": {"Statement": [{"Effect": "Allow", "Action": "*", "Resource": "*"}]}}],
        "cloudtrail": {"enabled": False},
    }
    p = tmp_path / 'cfg.json'
    p.write_text(json.dumps(cfg))
    res = PostureAudit().execute(str(p))
    assert res.data['count'] >= 4
    rule_ids = {f['rule_id'] for f in res.data['findings']}
    assert 'AWS_S3_PUBLIC_ACL' in rule_ids
    assert 'AWS_IAM_WILDCARD_POLICY' in rule_ids
