"""
Module: packages/mago-kit-ui/tests/unit/test_email_permute.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.email_permute import permute_emails


def test_permute_emails():
    emails = permute_emails('John', 'Doe', 'example.com')
    assert 'john.doe@example.com' in emails
    assert 'jdoe@example.com' in emails
    assert 'john@example.com' in emails
    assert len(emails) >= 10
