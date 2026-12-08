"""SQLite-backed checkpoint/state store for long-running scans.

Stores run metadata and arbitrary JSON checkpoints keyed by (run_id, key).
"""
from __future__ import annotations

import json
import sqlite3
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from core.config import cache_dir


def _db_path() -> Path:
    path = cache_dir() / "state.db"
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


@dataclass
class Checkpoint:
    run_id: str
    key: str
    value: Any
    updated_at: float


class StateStore:
    def __init__(self, db_path: Path | None = None):
        self.db_path = db_path or _db_path()
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA synchronous=NORMAL")
        return conn

    def _init_db(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS checkpoints (
                    run_id TEXT NOT NULL,
                    key TEXT NOT NULL,
                    value TEXT NOT NULL,
                    updated_at REAL NOT NULL,
                    PRIMARY KEY (run_id, key)
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS runs (
                    run_id TEXT PRIMARY KEY,
                    target TEXT,
                    tool TEXT,
                    status TEXT,
                    created_at REAL NOT NULL,
                    updated_at REAL NOT NULL,
                    meta TEXT
                )
                """
            )

    def start_run(self, run_id: str, *, target: str = "", tool: str = "", meta: dict[str, Any] | None = None) -> None:
        now = time.time()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO runs(run_id, target, tool, status, created_at, updated_at, meta)
                VALUES(?, ?, ?, 'running', ?, ?, ?)
                ON CONFLICT(run_id) DO UPDATE SET
                    target=excluded.target,
                    tool=excluded.tool,
                    status='running',
                    updated_at=excluded.updated_at,
                    meta=excluded.meta
                """,
                (run_id, target, tool, now, now, json.dumps(meta or {}, ensure_ascii=False)),
            )

    def finish_run(self, run_id: str, status: str = "done") -> None:
        with self._connect() as conn:
            conn.execute(
                "UPDATE runs SET status=?, updated_at=? WHERE run_id=?",
                (status, time.time(), run_id),
            )

    def set(self, run_id: str, key: str, value: Any) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO checkpoints(run_id, key, value, updated_at)
                VALUES(?, ?, ?, ?)
                ON CONFLICT(run_id, key) DO UPDATE SET
                    value=excluded.value,
                    updated_at=excluded.updated_at
                """,
                (run_id, key, json.dumps(value, ensure_ascii=False), time.time()),
            )

    def get(self, run_id: str, key: str, default: Any = None) -> Any:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT value FROM checkpoints WHERE run_id=? AND key=?",
                (run_id, key),
            ).fetchone()
        if not row:
            return default
        return json.loads(row[0])

    def list_keys(self, run_id: str) -> list[str]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT key FROM checkpoints WHERE run_id=? ORDER BY key",
                (run_id,),
            ).fetchall()
        return [r[0] for r in rows]

    def load_run(self, run_id: str) -> dict[str, Any] | None:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT run_id,target,tool,status,created_at,updated_at,meta FROM runs WHERE run_id=?",
                (run_id,),
            ).fetchone()
        if not row:
            return None
        return {
            "run_id": row[0],
            "target": row[1],
            "tool": row[2],
            "status": row[3],
            "created_at": row[4],
            "updated_at": row[5],
            "meta": json.loads(row[6] or "{}"),
        }
