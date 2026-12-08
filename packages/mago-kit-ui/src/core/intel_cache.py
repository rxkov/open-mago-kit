"""
intel_cache.py — Intelligent caching layer for API data with TTL and decision support.

Features:
- SQLite-backed persistent cache
- TTL per data type (DNS=24h, breaches=7d, vulns=1h)
- Freshness scoring for decision making
- Automatic stale data cleanup
- Query cost tracking
"""

from __future__ import annotations

import hashlib
import json
import sqlite3
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from core.config import cache_dir

CACHE_DIR = cache_dir()
CACHE_DB = CACHE_DIR / "intel_cache.db"

TTL_CONFIG = {
    "dns": 86400,
    "subdomain": 86400,
    "whois": 604800,
    "cert": 86400,
    "breach": 604800,
    "vuln": 3600,
    "tech": 86400,
    "geo": 2592000,
    "asn": 604800,
    "port": 3600,
    "reputation": 3600,
    "social": 86400,
    "default": 3600,
}

COST_CONFIG = {
    "shodan": 1,
    "securitytrails": 1,
    "virustotal": 0.25,
    "censys": 1,
    "hibp": 0.1,
    "greynoise": 1,
    "dehashed": 5,
    "intelx": 2,
    "free": 0,
}


@dataclass
class CacheEntry:
    key: str
    data_type: str
    source: str
    data: Any
    created_at: float
    ttl: int
    cost: float
    hits: int = 0

    @property
    def age_seconds(self) -> float:
        return time.time() - self.created_at

    @property
    def is_fresh(self) -> bool:
        return self.age_seconds < self.ttl

    @property
    def freshness_score(self) -> float:
        if self.age_seconds >= self.ttl:
            return 0.0
        return 1.0 - (self.age_seconds / self.ttl)


class IntelCache:
    def __init__(self, db_path: Path = CACHE_DB):
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _init_db(self) -> None:
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS cache (
                    key TEXT PRIMARY KEY,
                    data_type TEXT,
                    source TEXT,
                    data TEXT,
                    created_at REAL,
                    ttl INTEGER,
                    cost REAL,
                    hits INTEGER DEFAULT 0
                )
            """)
            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_type ON cache(data_type)
            """)
            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_source ON cache(source)
            """)

    @staticmethod
    def make_key(source: str, target: str, params: dict | None = None) -> str:
        raw = f"{source}:{target}"
        if params:
            raw += f":{json.dumps(params, sort_keys=True)}"
        return hashlib.sha256(raw.encode()).hexdigest()[:32]

    def get(self, key: str) -> CacheEntry | None:
        with sqlite3.connect(self.db_path) as conn:
            row = conn.execute(
                "SELECT * FROM cache WHERE key = ?", (key,)
            ).fetchone()

            if not row:
                return None

            entry = CacheEntry(
                key=row[0],
                data_type=row[1],
                source=row[2],
                data=json.loads(row[3]),
                created_at=row[4],
                ttl=row[5],
                cost=row[6],
                hits=row[7],
            )

            conn.execute(
                "UPDATE cache SET hits = hits + 1 WHERE key = ?", (key,)
            )

            return entry

    def get_fresh(self, key: str) -> CacheEntry | None:
        entry = self.get(key)
        if entry and entry.is_fresh:
            return entry
        return None

    def set(
        self,
        key: str,
        data: Any,
        data_type: str = "default",
        source: str = "unknown",
        ttl: int | None = None,
        cost: float | None = None,
    ) -> None:
        if ttl is None:
            ttl = TTL_CONFIG.get(data_type, TTL_CONFIG["default"])
        if cost is None:
            cost = COST_CONFIG.get(source, 0)

        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                INSERT OR REPLACE INTO cache
                (key, data_type, source, data, created_at, ttl, cost, hits)
                VALUES (?, ?, ?, ?, ?, ?, ?, 0)
                """,
                (key, data_type, source, json.dumps(data), time.time(), ttl, cost),
            )

    def delete(self, key: str) -> None:
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("DELETE FROM cache WHERE key = ?", (key,))

    def cleanup_stale(self) -> int:
        with sqlite3.connect(self.db_path) as conn:
            now = time.time()
            cursor = conn.execute(
                "DELETE FROM cache WHERE created_at + ttl < ?", (now,)
            )
            return cursor.rowcount

    def get_stats(self) -> dict:
        with sqlite3.connect(self.db_path) as conn:
            total = conn.execute("SELECT COUNT(*) FROM cache").fetchone()[0]
            by_type = dict(
                conn.execute(
                    "SELECT data_type, COUNT(*) FROM cache GROUP BY data_type"
                ).fetchall()
            )
            by_source = dict(
                conn.execute(
                    "SELECT source, COUNT(*) FROM cache GROUP BY source"
                ).fetchall()
            )
            total_hits = conn.execute(
                "SELECT SUM(hits) FROM cache"
            ).fetchone()[0] or 0
            total_cost = conn.execute(
                "SELECT SUM(cost) FROM cache"
            ).fetchone()[0] or 0

            now = time.time()
            fresh = conn.execute(
                "SELECT COUNT(*) FROM cache WHERE created_at + ttl > ?", (now,)
            ).fetchone()[0]

            return {
                "total_entries": total,
                "fresh_entries": fresh,
                "stale_entries": total - fresh,
                "total_hits": total_hits,
                "total_cost_saved": total_cost * total_hits,
                "by_type": by_type,
                "by_source": by_source,
            }

    def query_for_target(self, target: str) -> list[CacheEntry]:
        with sqlite3.connect(self.db_path) as conn:
            rows = conn.execute(
                "SELECT * FROM cache WHERE key LIKE ?",
                (f"%{hashlib.sha256(target.encode()).hexdigest()[:8]}%",),
            ).fetchall()

            return [
                CacheEntry(
                    key=row[0],
                    data_type=row[1],
                    source=row[2],
                    data=json.loads(row[3]),
                    created_at=row[4],
                    ttl=row[5],
                    cost=row[6],
                    hits=row[7],
                )
                for row in rows
            ]


_cache = IntelCache()


def cache_get(source: str, target: str, params: dict | None = None) -> Any | None:
    key = IntelCache.make_key(source, target, params)
    entry = _cache.get_fresh(key)
    return entry.data if entry else None


def cache_set(
    source: str,
    target: str,
    data: Any,
    data_type: str = "default",
    params: dict | None = None,
) -> None:
    key = IntelCache.make_key(source, target, params)
    _cache.set(key, data, data_type, source)


def cache_stats() -> dict:
    return _cache.get_stats()


def cache_cleanup() -> int:
    return _cache.cleanup_stale()
