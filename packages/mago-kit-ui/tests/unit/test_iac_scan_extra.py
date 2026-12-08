"""
Module: packages/mago-kit-ui/tests/unit/test_iac_scan_extra.py

Repository documentation for the Open MAGO Kit codebase.
"""

from defense.iac_scan import scan_text


def test_iac_scan_extra_rules():
    docker = "FROM ubuntu:22.04\nRUN chmod 777 /tmp\n"
    k8s = "apiVersion: v1\nkind: Pod\nspec:\n  containers:\n  - name: a\n    image: nginx:latest\n    securityContext:\n      readOnlyRootFilesystem: false\n"
    f1 = scan_text(docker, 'Dockerfile', 'dockerfile')
    f2 = scan_text(k8s, 'pod.yaml', 'kubernetes')
    assert any(x['rule_id'] == 'IAC006' for x in f1)
    assert any(x['rule_id'] == 'IAC025' for x in f2)
    assert any(x['rule_id'] == 'IAC024' for x in f2)
