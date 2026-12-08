"""
Module: packages/mago-kit-ui/tests/unit/test_archive_inspect.py

Repository documentation for the Open MAGO Kit codebase.
"""

import zipfile

from forensics.archive_inspect import inspect_archive


def test_archive_inspect_zip_slip(tmp_path):
    p = tmp_path / "test.zip"
    with zipfile.ZipFile(p, "w") as z:
        z.writestr("safe.txt", "ok")
        z.writestr("../evil.txt", "bad")
    res = inspect_archive(p)
    assert res["kind"] == "zip"
    assert res["entry_count"] == 2
    assert any(f["issue"] == "path_traversal" for f in res["findings"])


def test_archive_inspect_clean(tmp_path):
    p = tmp_path / "clean.zip"
    with zipfile.ZipFile(p, "w") as z:
        z.writestr("readme.txt", "hello")
    res = inspect_archive(p)
    assert res["count"] == 0
