"""
Module: packages/mago-kit-ui/tests/unit/test_log_analyzer.py

Repository documentation for the Open MAGO Kit codebase.
"""

from pathlib import Path

from defense.log_analyzer import analyze_log_file


def test_log_analyzer_detects_scanner(tmp_path: Path):
    log = tmp_path / "access.log"
    lines = [
        '1.2.3.4 - - [10/Oct/2000:13:55:36 -0700] "GET / HTTP/1.1" 200 2326 "-" "Mozilla/5.0"',
        '5.6.7.8 - - [10/Oct/2000:13:55:37 -0700] "GET /.env HTTP/1.1" 404 0 "-" "sqlmap/1.0"',
        '5.6.7.8 - - [10/Oct/2000:13:55:38 -0700] "GET /wp-admin HTTP/1.1" 404 0 "-" "sqlmap/1.0"',
        '5.6.7.8 - - [10/Oct/2000:13:55:39 -0700] "GET /backup.sql HTTP/1.1" 404 0 "-" "sqlmap/1.0"',
    ]
    log.write_text("\n".join(lines))
    res = analyze_log_file(str(log), tail=100)
    assert res["total_requests"] == 4
    assert res["unique_ips"] == 2
    assert res["suspicious_ip_count"] >= 1
    ips = {p["ip"] for p in res["detected_probes"]}
    assert "5.6.7.8" in ips
