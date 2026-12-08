"""
Module: packages/mago-kit-ui/tests/unit/test_email_security_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.email_security_audit import audit_email_security


def test_email_security_audit_consolidates(monkeypatch):
    import recon.caa_check as caa
    import recon.dkim_check as dkim
    import recon.dnssec_check as dnssec
    import recon.mta_sts_check as mta
    import recon.spf_dmarc_check as spf

    monkeypatch.setattr(spf, "check_spf_dmarc", lambda domain, resolver=None, timeout=8.0: {"spf": "v=spf1 -all", "dmarc": "v=DMARC1; p=reject", "findings": []})
    monkeypatch.setattr(dkim, "check_dkim", lambda domain, selectors=None, resolver=None, timeout=8.0: {"found": ["default"], "findings": []})
    monkeypatch.setattr(caa, "check_caa", lambda domain, resolver=None, timeout=8.0: {"has_caa": True, "findings": []})
    monkeypatch.setattr(dnssec, "check_dnssec", lambda domain, resolver=None, timeout=8.0: {"has_dnssec": True, "findings": []})
    monkeypatch.setattr(mta, "check_mta_sts", lambda domain, resolver=None, timeout=8.0: {"has_mta_sts": True, "findings": []})

    res = audit_email_security("example.com")
    assert res["finding_count"] == 0
    assert res["score"] == 100
    assert res["summary"]["has_spf"] is True
    assert res["summary"]["has_dmarc"] is True
    assert res["summary"]["has_dkim"] is True
    assert res["summary"]["has_caa"] is True
    assert res["summary"]["has_dnssec"] is True
    assert res["summary"]["has_mta_sts"] is True


def test_email_security_audit_scores_findings(monkeypatch):
    import recon.caa_check as caa
    import recon.dkim_check as dkim
    import recon.dnssec_check as dnssec
    import recon.mta_sts_check as mta
    import recon.spf_dmarc_check as spf

    monkeypatch.setattr(spf, "check_spf_dmarc", lambda domain, resolver=None, timeout=8.0: {"spf": "", "dmarc": "", "findings": [{"severity": "high", "title": "Missing SPF"}]})
    monkeypatch.setattr(dkim, "check_dkim", lambda domain, selectors=None, resolver=None, timeout=8.0: {"found": [], "findings": [{"severity": "low", "title": "No DKIM"}]})
    monkeypatch.setattr(caa, "check_caa", lambda domain, resolver=None, timeout=8.0: {"has_caa": False, "findings": []})
    monkeypatch.setattr(dnssec, "check_dnssec", lambda domain, resolver=None, timeout=8.0: {"has_dnssec": False, "findings": []})
    monkeypatch.setattr(mta, "check_mta_sts", lambda domain, resolver=None, timeout=8.0: {"has_mta_sts": False, "findings": []})

    res = audit_email_security("example.com")
    assert res["finding_count"] == 2
    assert res["score"] == 75
    assert res["findings"][0]["check"] == "spf_dmarc"
