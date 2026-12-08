from recon.cidr_utils import expand_cidr, parse_cidr


def test_parse_and_expand_cidr():
    info = parse_cidr("192.168.0.0/30")
    assert info["size"] == 4
    assert "192.168.0.1" in expand_cidr("192.168.0.0/30")
