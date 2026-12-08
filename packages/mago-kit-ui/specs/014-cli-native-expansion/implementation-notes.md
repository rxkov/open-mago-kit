# Implementation Notes

Implemented:
- `src/mago/cli.py` + `src/mago/__main__.py`: CLI with `list` and `run`, ToolBase discovery + script-tool fallback.
- `pyproject.toml`: console scripts `mago-kit`, `mago`; readme metadata.
- `README.md`: install, CLI usage, dev commands.
- `src/web/vuln_scan.py`: non-destructive indicators for reflected XSS, error-based SQLi, open redirect, path traversal.
- `src/web/dir_discover.py`: native content discovery with threaded probing.
- Tests: `tests/unit/test_cli.py`, `test_web_vuln_scan.py`, `test_dir_discover.py`.
- `src/core/utils/base.py`: added `ToolMeta.credit_cost` default for compatibility with existing tools.

Verification (local): pytest, ruff, compileall.
