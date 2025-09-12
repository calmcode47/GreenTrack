# db.py
from __future__ import annotations

import os
import sqlite3
import threading
import time
from pathlib import Path
from typing import Dict, List, Any, Optional, Iterable

# DB location: file adjacent to this module by default (override via ENV)
DB_FILE = os.getenv("DB_FILE", str(Path(__file__).resolve().parent / "data.db"))

# Serialize writes lightly to avoid multi-thread contention in demos
_WRITE_LOCK = threading.Lock()

# Detect and convert declared column types (e.g., DATETIME)
_DETECT_TYPES = sqlite3.PARSE_DECLTYPES | sqlite3.PARSE_COLNAMES


def _connect() -> sqlite3.Connection:
    """
    Create a new SQLite connection with sane defaults for a web backend:
    - WAL journaling for better read concurrency
    - NORMAL synchronous for good performance tradeoff
    - foreign_keys ON for integrity
    - busy_timeout to wait briefly if another connection is writing
    """
    # Ensure parent directory exists
    Path(DB_FILE).parent.mkdir(parents=True, exist_ok=True)

    # timeout maps to sqlite3_busy_timeout internally in CPython
    conn = sqlite3.connect(
        DB_FILE,
        timeout=5.0,                    # seconds
        isolation_level=None,           # autocommit mode
        check_same_thread=False,        # allow access from different threads (we serialize writes)
        detect_types=_DETECT_TYPES,
    )
    conn.row_factory = sqlite3.Row
    try:
        # Persistent WAL (once set, sticks to the DB file)
        conn.execute("PRAGMA journal_mode=WAL;")
        # Balanced durability/perf in WAL mode
        conn.execute("PRAGMA synchronous=NORMAL;")
        # Enforce FKs
        conn.execute("PRAGMA foreign_keys=ON;")
        # Extra safety: set busy timeout on the connection too
        conn.execute("PRAGMA busy_timeout=5000;")  # ms
    except Exception:
        # Pragmas are best-effort; keep going if a platform rejects one
        pass
    return conn

<<<<<<< Updated upstream

def _rows_to_dicts(rows: Iterable[sqlite3.Row]) -> List[Dict[str, Any]]:
    return [dict(r) for r in rows]


def _migrate_schema(conn: sqlite3.Connection) -> None:
    """
    Idempotent schema migrations for beta -> updated:
    - Ensure entries table exists
    - Add region and factor_version columns if missing
    - Create basic index on timestamp
    """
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
    # Add columns defensively for existing DBs
    try:
        conn.execute("ALTER TABLE entries ADD COLUMN region TEXT DEFAULT 'GLOBAL'")
    except Exception:
        pass
    try:
        conn.execute("ALTER TABLE entries ADD COLUMN factor_version TEXT DEFAULT 'v1'")
    except Exception:
        pass
    conn.execute("CREATE INDEX IF NOT EXISTS idx_entries_timestamp ON entries(timestamp)")


def init_db() -> None:
    """
    Initialize database file and run idempotent migrations.
    """
    with _connect() as conn:
        _migrate_schema(conn)


def _retry_on_busy(fn, max_tries: int = 3, base_sleep: float = 0.05):
    """
    Execute a DB operation with light retries on SQLITE_BUSY/locked.
    Useful even with busy_timeout since some conditions can bypass it.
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
                # Exponential backoff with cap
                time.sleep(min(base_sleep * (2 ** (tries - 1)), 0.5))
            else:
                raise


def save_entry(data: Dict[str, Any]) -> int:
    """
    Persist an entry; privacy still opt-in (only when upstream passes save=true).
    Stores region and factor_version if provided by the caller.
    """
    def _do():
        with _connect() as conn:
            cur = conn.execute("""
                INSERT INTO entries (
                    car_km, bus_km, train_km, flight_hrs, electricity_kwh, meat_kg, total, region, factor_version
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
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

    # Serialize write path to reduce contention in multi-thread demo environments
    with _WRITE_LOCK:
        return _retry_on_busy(_do)


def get_history(limit: int = 20) -> List[Dict[str, Any]]:
    """
    Return recent entries with a hard limit cap to avoid heavy scans in demos.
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

=======
def init_db() -> None:
    with _connect() as conn:
        # Check if table exists
        table_exists = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='entries'"
        ).fetchone()
        
        if not table_exists:
            # Create new table with user_id column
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
                user_id TEXT NOT NULL
            )
            """)
        else:
            # Check if user_id column exists
            column_exists = conn.execute(
                "PRAGMA table_info(entries)"
            ).fetchall()
            column_names = [col[1] for col in column_exists]
            
            # Add user_id column if it doesn't exist
            if 'user_id' not in column_names:
                conn.execute("ALTER TABLE entries ADD COLUMN user_id TEXT DEFAULT 'default_user' NOT NULL")
        
        conn.execute("CREATE INDEX IF NOT EXISTS idx_entries_timestamp ON entries(timestamp)")
        # Only create index if column exists
        conn.execute("CREATE INDEX IF NOT EXISTS idx_entries_user_id ON entries(user_id)")

def save_entry(data: Dict[str, Any]) -> int:
    with _connect() as conn:
        cur = conn.execute("""
            INSERT INTO entries (car_km, bus_km, train_km, flight_hrs, electricity_kwh, meat_kg, total, user_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            float(data.get("car_km", 0)),
            float(data.get("bus_km", 0)),
            float(data.get("train_km", 0)),
            float(data.get("flight_hrs", 0)),
            float(data.get("electricity_kwh", 0)),
            float(data.get("meat_kg", 0)),
            float(data.get("total", 0)),
            str(data.get("user_id", "")),
        ))
        return cur.lastrowid

def get_history(limit: int = 20, user_id: Optional[str] = None) -> List[Dict[str, Any]]:
    limit = max(1, min(limit, 200))
    with _connect() as conn:
        if user_id:
            cur = conn.execute("""
                SELECT id, timestamp, car_km, bus_km, train_km, flight_hrs, electricity_kwh, meat_kg, total, user_id
                FROM entries
                WHERE user_id = ?
                ORDER BY id DESC
                LIMIT ?
            """, (user_id, limit))
        else:
            cur = conn.execute("""
                SELECT id, timestamp, car_km, bus_km, train_km, flight_hrs, electricity_kwh, meat_kg, total, user_id
                FROM entries
                ORDER BY id DESC
                LIMIT ?
            """, (limit,))
        rows = cur.fetchall()
    keys = ["id","timestamp","car_km","bus_km","train_km","flight_hrs","electricity_kwh","meat_kg","total","user_id"]
    return [dict(zip(keys, r)) for r in rows]
>>>>>>> Stashed changes

def clear_history() -> None:
    """
    Delete all entries (irreversible).
    """
    def _do():
        with _connect() as conn:
            conn.execute("DELETE FROM entries")
    with _WRITE_LOCK:
        _retry_on_busy(_do)


def maintain() -> None:
    """
    Optional: run periodic maintenance for WAL and free space:
    - Checkpoint WAL (TRUNCATE) to keep file sizes small
    - VACUUM to defragment database file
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
