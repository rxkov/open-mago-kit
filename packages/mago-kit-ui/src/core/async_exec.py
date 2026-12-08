"""Small async execution helpers for bounded concurrent IO."""
from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable, Iterable
from typing import TypeVar

T = TypeVar("T")
R = TypeVar("R")


async def gather_limited(
    items: Iterable[T],
    worker: Callable[[T], Awaitable[R]],
    *,
    limit: int = 20,
    return_exceptions: bool = False,
) -> list[R | Exception]:
    """Run an async worker over items with bounded concurrency."""
    semaphore = asyncio.Semaphore(max(1, int(limit)))
    results: list[R | Exception] = []

    async def run_one(item: T) -> R | Exception:
        async with semaphore:
            try:
                return await worker(item)
            except Exception as exc:
                if return_exceptions:
                    return exc
                raise

    tasks = [asyncio.create_task(run_one(item)) for item in items]
    for task in tasks:
        results.append(await task)
    return results


def run_async(coro: Awaitable[R]) -> R:
    """Run a coroutine from sync code."""
    return asyncio.run(coro)  # type: ignore[arg-type]
