"""
Module: packages/mago-kit-ui/tests/unit/test_js_lib_detect.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.js_lib_detect import detect_js_libs


def test_js_lib_detect_versions():
    html = '<script src="/js/jquery-3.6.0.min.js"></script><script src="bootstrap.bundle.min.js"></script>'
    res = detect_js_libs("https://ex.test", html=html)
    names = {(lib["name"], lib.get("version")) for lib in res["libraries"]}
    assert ("jQuery", "3.6.0") in names
    assert any(n == "Bootstrap" for n, _ in names)
