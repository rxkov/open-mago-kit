from net.parse_ports import parse_ports


def test_parse_ports():
    assert parse_ports('80,443,8000-8002') == [80, 443, 8000, 8001, 8002]
    assert parse_ports('22') == [22]
