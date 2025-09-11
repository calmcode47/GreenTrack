# db.py
from __future__ import annotations

import os
import sqlite3
import threading
import time
from pathlib import Path
from typing import Dict, List, Any, Optional, Iterable, Callable


# Database file path (override via env DB_FILE)
DB_FILE = os.getenv("DB_FILE", str(Path(__file__).resolve().parent / "data.db"))


# Light write serialization to reduce contention in demo/concurrent environments
_WRITE_LOCK = threading.Lock()

# Detect declared column types on fetch (e.g., DATETIME)
_DETECT_TYPES = sqlite3.PARSE_DECLTYPES | sqlite3.PARSE_COLNAMES


def _connect() -> sqlite3.Connection:
    """
    Create a new SQLite connection with pragmatic defaults for a web backend:
    - journal_mode=WAL (read concurrency, persistent setting)
    - synchronous=NORMAL (balanced durability/perf in WAL)
    - foreign_keys=ON (enforce integrity)
    - busy_timeout=5000ms (avoid immediate SQLITE_BUSY on transient locks)
    - row_factory=sqlite3.Row (named access for readability)
    - autocommit via isolation_level=None
    """
    # Ensure parent dir exists
    Path(DB_FILE).parent.mkdir(parents=True, exist_ok=True)

    conn = sqlite3.connect(
        DB_FILE,
        timeout=5.0,                 # API-level timeout; busy_timeout PRAGMA is also applied
        isolation_level=None,        # autocommit (explicit transactions still possible)
        check_same_thread=False,     # share connection object across threads (we serialize writes)
        detect_types=_DETECT_TYPES,
    )
    conn.row_factory = sqlite3.Row  # named columns access improves maintainability
    try:
        # WAL is persistent and improves read concurrency
        conn.execute("PRAGMA journal_mode=WAL;")
        # Balanced durability/perf appropriate for WAL
        conn.execute("PRAGMA synchronous=NORMAL;")
        # Enforce foreign keys
        conn.execute("PRAGMA foreign_keys=ON;")
        # Back off briefly instead of immediate SQLITE_BUSY
        conn.execute("PRAGMA busy_timeout=5000;")
        # Optional: reasonable cache can be configured here if desired
        # conn.execute("PRAGMA cache_size=-20000;")  # ~20MB if page_size=1KiB
    except Exception:
        # PRAGMAs are best-effort; keep going if not supported on platform
        pass
    return conn


def _rows_to_dicts(rows: Iterable[sqlite3.Row]) -> List[Dict[str, Any]]:
    return [dict(r) for r in rows]


def _retry_on_busy(fn: Callable[[], Any], max_tries: int = 3, base_sleep: float = 0.05) -> Any:
    """
    Execute a DB operation with light retries on SQLITE_BUSY/locked.
    Even with busy_timeout, some contention scenarios can surface; retry helps smooth spikes.
    """
    tries = 0
    while True:
        try:
            return fn()
        except sqlite3.OperationalError as e:
            msg = str(e).lower()
            if "locked" in msg or "busy" in msg:
                tries += 1
                if tries >= max_tries:
                    raise
                # Exponential backoff with a small cap
                time.sleep(min(base_sleep * (2 ** (tries - 1)), 0.5))
            else:
                raise


def _migrate_schema(conn: sqlite3.Connection) -> None:
    """
    Idempotent schema migrations:
    - entries: persisted footprint inputs + total + region + factor_version
    - users: credentials for JWT auth (username unique + password_hash)
    - index: entries.timestamp for basic time-ordered queries
    """
    # Entries table
    conn.execute("""
        CREATE TABLE IF NOT EXISTS entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            car_km REAL DEFAULT 0,
            bus_km REAL DEFAULT 0,
            train_km REAL DEFAULT 0,
            flight_hrs REAL DEFAULT 0,
            electricity_kwh REAL DEFAULT 0,
            meat_kg REAL DEFAULT 0,
            total REAL DEFAULT 0,
            region TEXT DEFAULT 'GLOBAL',
            factor_version TEXT DEFAULT 'v1'
        )
    """)

    # Add columns defensively for pre-existing DBs
    try:
        conn.execute("ALTER TABLE entries ADD COLUMN region TEXT DEFAULT 'GLOBAL'")
    except Exception:
        pass
    try:
        conn.execute("ALTER TABLE entries ADD COLUMN factor_version TEXT DEFAULT 'v1'")
    except Exception:
        pass

    conn.execute("CREATE INDEX IF NOT EXISTS idx_entries_timestamp ON entries(timestamp)")

    # Users table for JWT auth
    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL
        )
    """)
    conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(username)")


def init_db() -> None:
    """
    Initialize database file and run idempotent migrations.
    """
    with _connect() as conn:
        _migrate_schema(conn)


def save_entry(data: Dict[str, Any]) -> int:
    """
    Persist one footprint entry (opt-in privacy; only when caller decides to save).
    Stores raw inputs plus computed total, region, and factor_version when provided.
    """
    def _do():
        with _connect() as conn:
            cur = conn.execute("""
                INSERT INTO entries (
                    car_km, bus_km, train_km, flight_hrs, electricity_kwh, meat_kg, total, region, factor_version
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                float(data.get("car_km", 0) or 0),
                float(data.get("bus_km", 0) or 0),
                float(data.get("train_km", 0) or 0),
                float(data.get("flight_hrs", 0) or 0),
                float(data.get("electricity_kwh", 0) or 0),
                float(data.get("meat_kg", 0) or 0),
                float(data.get("total", 0) or 0),
                str(data.get("region", "GLOBAL") or "GLOBAL"),
                str(data.get("factor_version", "v1") or "v1"),
            ))
            return cur.lastrowid

    with _WRITE_LOCK:
        return _retry_on_busy(_do)


def get_history(limit: int = 20) -> List[Dict[str, Any]]:
    """
    Return most recent entries, capped to avoid heavy scans in demo/production defaults.
    """
    limit = max(1, min(int(limit or 20), 200))
    with _connect() as conn:
        cur = conn.execute(f"""
            SELECT id, timestamp, car_km, bus_km, train_km, flight_hrs,
                   electricity_kwh, meat_kg, total, region, factor_version
            FROM entries
            ORDER BY id DESC
            LIMIT ?
        """, (limit,))
        return _rows_to_dicts(cur.fetchall())


def clear_history() -> None:
    """
    Delete all entries (irreversible).
    """
    def _do():
        with _connect() as conn:
            conn.execute("DELETE FROM entries")

    with _WRITE_LOCK:
        _retry_on_busy(_do)


def create_user(username: str, password_hash: str) -> int:
    """
    Create a user account (username must be unique).
    """
    def _do():
        with _connect() as conn:
            cur = conn.execute(
                "INSERT INTO users (username, password_hash) VALUES (?, ?)",
                (str(username), str(password_hash)),
            )
            return cur.lastrowid

    with _WRITE_LOCK:
        return _retry_on_busy(_do)


def get_user_by_username(username: str) -> Optional[Dict[str, Any]]:
    """
    Get user by username with password_hash (for login verification).
    """
    with _connect() as conn:
        cur = conn.execute(
            "SELECT id, username, password_hash, created_at FROM users WHERE username = ?",
            (str(username),),
        )
        row = cur.fetchone()
        return dict(row) if row else None


def maintain() -> None:
    """
    Optional maintenance:
    - wal_checkpoint(TRUNCATE): checkpoint and truncate WAL to reclaim space
    - VACUUM: defragment database file (can be I/O intensive; run during low-traffic)
    """
    with _connect() as conn:
        try:
            conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
        except Exception:
            pass
        try:
            conn.execute("VACUUM")
        except Exception:
            pass
