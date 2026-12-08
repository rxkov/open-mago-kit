"""
Module: packages/mago-kit-ui/tests/unit/test_async_exec.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import asyncio

from core.async_exec import gather_limited, run_async


def test_gather_limited_runs_all_items():
    async def worker(x: int) -> int:
        await asyncio.sleep(0)
        return x * 2

    result = run_async(gather_limited([1, 2, 3], worker, limit=2))
    assert result == [2, 4, 6]
