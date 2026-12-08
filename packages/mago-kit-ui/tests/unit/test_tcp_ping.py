"""
Module: packages/mago-kit-ui/tests/unit/test_tcp_ping.py

Repository documentation for the Open MAGO Kit codebase.
"""


from net.tcp_ping import tcp_ping


def test_tcp_ping_closed():
    # pick an unlikely high port on localhost; may be closed
    res=tcp_ping('127.0.0.1', port=9, timeout=0.2)
    assert 'open' in res
