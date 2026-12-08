from web.payload_bank import get_payloads


def test_payload_bank_categories():
    res = get_payloads()
    assert 'xss_reflection' in res['categories']
    assert res['count'] > 5
    ssti = get_payloads('ssti')
    assert ssti['count'] >= 1
    for cat in ['ssrf', 'xxe', 'crlf', 'lfi', 'jwt', 'header_injection']:
        assert cat in res['categories']
        assert get_payloads(cat)['count'] >= 1
