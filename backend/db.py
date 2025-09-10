# db.py
import sqlite3
from typing import Dict, List, Any, Optional

DB_FILE = "data.db"

def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_FILE, timeout=5.0, isolation_level=None, check_same_thread=False)
    # Enable WAL for better concurrency in read-heavy scenarios
    try:
        conn.execute("PRAGMA journal_mode=WAL;")  # persisted per DB file [1]
        conn.execute("PRAGMA synchronous=NORMAL;")
        conn.execute("PRAGMA foreign_keys=ON;")
    except Exception:
        pass
    return conn

def init_db() -> None:
    with _connect() as conn:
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
            total REAL DEFAULT 0
        )
        """)
        conn.execute("CREATE INDEX IF NOT EXISTS idx_entries_timestamp ON entries(timestamp)")

def save_entry(data: Dict[str, Any]) -> int:
    with _connect() as conn:
        cur = conn.execute("""
            INSERT INTO entries (car_km, bus_km, train_km, flight_hrs, electricity_kwh, meat_kg, total)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            float(data.get("car_km", 0)),
            float(data.get("bus_km", 0)),
            float(data.get("train_km", 0)),
            float(data.get("flight_hrs", 0)),
            float(data.get("electricity_kwh", 0)),
            float(data.get("meat_kg", 0)),
            float(data.get("total", 0)),
        ))
        return cur.lastrowid

def get_history(limit: int = 20) -> List[Dict[str, Any]]:
    limit = max(1, min(limit, 200))
    with _connect() as conn:
        cur = conn.execute("""
            SELECT id, timestamp, car_km, bus_km, train_km, flight_hrs, electricity_kwh, meat_kg, total
            FROM entries
            ORDER BY id DESC
            LIMIT ?
        """, (limit,))
        rows = cur.fetchall()
    keys = ["id","timestamp","car_km","bus_km","train_km","flight_hrs","electricity_kwh","meat_kg","total"]
    return [dict(zip(keys, r)) for r in rows]

def clear_history() -> None:
    with _connect() as conn:
        conn.execute("DELETE FROM entries")

def maintain() -> None:
    """Optional: run periodic maintenance when needed."""
    with _connect() as conn:
        conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
        conn.execute("VACUUM")
