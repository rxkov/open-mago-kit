"""
Module: packages/mago-kit-ui/tests/unit/test_email_harvest.py

Repository documentation for the Open MAGO Kit codebase.
"""

from osint.email_harvest import harvest_emails


def test_harvest_emails_filters_domain():
    text = 'Contact admin@example.com or sales@other.com, visit sub.example.com'
    res = harvest_emails(text, domain='example.com')
    assert 'admin@example.com' in res['emails']
    assert 'sales@other.com' not in res['emails']
    assert 'sub.example.com' in res['hosts']
