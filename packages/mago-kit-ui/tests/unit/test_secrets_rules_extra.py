"""
Module: packages/mago-kit-ui/tests/unit/test_secrets_rules_extra.py

Repository documentation for the Open MAGO Kit codebase.
"""

from defense.secrets.scanner import scan_text


def test_extra_secret_rules():
    text = '''
https://discord.com/api/webhooks/123456789012345678/abcDEF_ghi-jklMNOpqr
123456789:AAH1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q
key-0123456789abcdef0123456789abcdef
'''
    findings = scan_text(text, source='t.txt')
    rules = {f.rule for f in findings}
    assert 'discord_webhook' in rules
    assert 'telegram_bot_token' in rules
    assert 'mailgun_api_key' in rules


def test_extra_secret_rules_batch93():
    text = """
    mc = "0123456789abcdef0123456789abcdef-us1"
    nr = "NRAK-ABCDEFGHIJKLMNOPQRSTUVWXYZ1"
    do1 = "dop_v1_""" + "a"*64 + """"
    do2 = "doo_v1_""" + "b"*64 + """"
    """
    findings = scan_text(text, source="t.txt")
    rules = {f.rule for f in findings}
    assert "mailchimp_api_key" in rules
    assert "newrelic_api_key" in rules
    assert "digitalocean_pat" in rules
    assert "digitalocean_oauth" in rules
