"""
Module: packages/mago-kit-ui/tests/unit/test_scan_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

import json

from net.scan_parse import parse_scan_file


def test_parse_nmap_xml(tmp_path):
    p = tmp_path / 'scan.xml'
    p.write_text('''<?xml version="1.0"?>
<nmaprun><host><address addr="1.2.3.4" addrtype="ipv4"/>
<ports><port protocol="tcp" portid="80"><state state="open"/><service name="http" product="nginx"/></port>
<port protocol="tcp" portid="22"><state state="closed"/><service name="ssh"/></port></ports></host></nmaprun>''')
    res = parse_scan_file(p)
    assert res['format'] == 'nmap_xml'
    assert res['host_count'] == 1
    assert res['open_port_count'] == 1
    assert res['hosts'][0]['open_ports'][0]['port'] == 80

def test_parse_masscan_json(tmp_path):
    p = tmp_path / 'scan.json'
    p.write_text(json.dumps([{"ip":"1.2.3.4","ports":[{"port":443,"proto":"tcp","status":"open"}]}]))
    res = parse_scan_file(p)
    assert res['format'] == 'masscan_json'
    assert res['open_port_count'] == 1
