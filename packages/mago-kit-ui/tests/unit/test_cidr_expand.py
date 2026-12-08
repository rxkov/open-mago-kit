from net.cidr_expand import expand_cidr


def test_cidr_expand():
    res = expand_cidr('192.168.1.0/30')
    assert res['count'] == 2
    assert '192.168.1.1' in res['hosts']
    res2 = expand_cidr('10.0.0.0/24', limit=5)
    assert res2['count'] == 5
    assert res2['truncated'] is True
