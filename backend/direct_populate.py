#!/usr/bin/env python3
"""
Direct database population for GreenTrack/GreenBudget (dev/staging use)

- Bypasses HTTP and auth; writes directly via db.save_entry()
- Computes category totals using utils.compute_carbon for realistic data
- Honors updated schema: region + factor_version persisted
- CLI and environment configuration for repeatable runs
"""

from __future__ import annotations

import sys
import os
import json
import argparse
from typing import Dict, Any, List

# Ensure local imports resolve when run from project root
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from db import save_entry, get_history, init_db  # uses WAL, busy_timeout, row_factory as configured in db.py
from utils import compute_carbon
from schemas import ConsumptionData


# ----------------------------
# Defaults & scenarios
# ----------------------------

DEFAULT_FACTOR_VERSION = os.getenv("FACTOR_VERSION", "v1")

DEFAULT_SCENARIOS: List[Dict[str, Any]] = [
    {
        "name": "Urban Commuter",
        "data": {
            "car_km": 120.0, "bus_km": 30.0, "train_km": 20.0,
            "flight_hrs": 0.0, "electricity_kwh": 180.0, "meat_kg": 3.5,
            "region": "US", "unit_period": "weekly"
        }
    },
    {
        "name": "Frequent Traveler",
        "data": {
            "car_km": 80.0, "bus_km": 10.0, "train_km": 50.0,
            "flight_hrs": 4.0, "electricity_kwh": 220.0, "meat_kg": 5.0,
            "region": "EU", "unit_period": "weekly"
        }
    },
    {
        "name": "Eco-Conscious User",
        "data": {
            "car_km": 20.0, "bus_km": 40.0, "train_km": 60.0,
            "flight_hrs": 0.5, "electricity_kwh": 120.0, "meat_kg": 1.0,
            "region": "IN", "unit_period": "weekly"
        }
    },
    {
        "name": "High Carbon Lifestyle",
        "data": {
            "car_km": 250.0, "bus_km": 5.0, "train_km": 0.0,
            "flight_hrs": 6.0, "electricity_kwh": 350.0, "meat_kg": 8.0,
            "region": "US", "unit_period": "weekly"
        }
    },
    {
        "name": "Student Lifestyle",
        "data": {
            "car_km": 10.0, "bus_km": 50.0, "train_km": 25.0,
            "flight_hrs": 0.0, "electricity_kwh": 100.0, "meat_kg": 2.0,
            "region": "EU", "unit_period": "weekly"
        }
    },
]


# ----------------------------
# Utilities
# ----------------------------

def _coerce_nonneg(v: Any) -> float:
    try:
        f = float(v)
        return f if f >= 0.0 else 0.0
    except Exception:
        return 0.0


def _sanitize_for_db(entry: Dict[str, Any], total: float, factor_version: str) -> Dict[str, Any]:
    """Prepare an entry dict compatible with db.save_entry schema."""
    # Ensure basic numeric hygiene on write path even though compute already validated
    return {
        "car_km": _coerce_nonneg(entry.get("car_km", 0)),
        "bus_km": _coerce_nonneg(entry.get("bus_km", 0)),
        "train_km": _coerce_nonneg(entry.get("train_km", 0)),
        "flight_hrs": _coerce_nonneg(entry.get("flight_hrs", 0)),
        "electricity_kwh": _coerce_nonneg(entry.get("electricity_kwh", 0)),
        "meat_kg": _coerce_nonneg(entry.get("meat_kg", 0)),
        "total": _coerce_nonneg(total),
        "region": str(entry.get("region", "GLOBAL") or "GLOBAL"),
        "factor_version": str(factor_version or "v1"),
    }


def _load_scenarios_from_file(path: str) -> List[Dict[str, Any]]:
    with open(path, "r", encoding="utf-8") as f:
        payload = json.load(f)
    # Accept either [{"name": "...","data": {...}}] or a flat list of {...}
    scenarios: List[Dict[str, Any]] = []
    if isinstance(payload, list):
        for i, item in enumerate(payload, start=1):
            if isinstance(item, dict) and "data" in item and isinstance(item["data"], dict):
                scenarios.append({"name": item.get("name") or f"Scenario {i}", "data": item["data"]})
            elif isinstance(item, dict):
                scenarios.append({"name": f"Scenario {i}", "data": item})
    return scenarios


# ----------------------------
# CLI
# ----------------------------

def parse_args() -> argparse.Namespace:
    ap = argparse.ArgumentParser(
        description="Directly populate the SQLite DB with computed footprint entries (dev/staging)."
    )
    ap.add_argument("--input", help="Optional JSON file with scenarios (see DEFAULT_SCENARIOS shape).")
    ap.add_argument("--region", help="Override region code for all scenarios (e.g., US, EU, IN).")
    ap.add_argument("--factor-version", default=DEFAULT_FACTOR_VERSION, help="Factor version tag to persist.")
    ap.add_argument("--history", type=int, default=10, help="Fetch N recent entries after populate.")
    return ap.parse_args()


# ----------------------------
# Main
# ----------------------------

def main():
    args = parse_args()

    print("Initializing database and schema (idempotent)...")
    init_db()  # Applies WAL and busy_timeout in db.py for better concurrency during dev runs
    # WAL mode is persistent per database and enables concurrent reads while writes occur, which is ideal for local dev servers. [1]

    if args.input:
        try:
            scenarios = _load_scenarios_from_file(args.input)
            if not scenarios:
                print(f"[warn] No scenarios found in {args.input}; falling back to defaults")
                scenarios = DEFAULT_SCENARIOS
        except Exception as e:
            print(f"[warn] Failed to read {args.input}: {e}; falling back to defaults")
            scenarios = DEFAULT_SCENARIOS
    else:
        scenarios = DEFAULT_SCENARIOS

    inserted = 0
    for i, item in enumerate(scenarios, start=1):
        name = item.get("name", f"Scenario {i}")
        raw = dict(item.get("data", {}))
        if args.region:
            raw["region"] = args.region  # optional CLI override across scenarios

        try:
            payload = ConsumptionData(**raw)
            breakdown = compute_carbon(payload)
            entry = _sanitize_for_db(
                raw,
                total=float(breakdown.total),
                factor_version=args.factor_version,
            )
            rowid = save_entry(entry)
            inserted += 1
            print(f"#{i:02d} {name}: total={entry['total']:.2f} kg CO2, region={entry['region']} -> rowid={rowid} OK")
        except Exception as e:
            print(f"#{i:02d} {name}: ERROR - {e}")

    print(f"\nInserted {inserted} entries.")
    try:
        hist = get_history(max(1, int(args.history or 10)))
        print(f"Recent entries fetched: {len(hist)}")
        for r in hist[:3]:
            rid = r.get("id")
            total = r.get("total", 0)
            region = r.get("region", "GLOBAL")
            print(f"  - id={rid} total={float(total):.2f} kg CO2 region={region}")
    except Exception as e:
        print(f"[warn] history read error: {e}")


if __name__ == "__main__":
    # Python's sqlite3 provides a lightweight, built-in DB-API client; the db module centralizes PRAGMAs, WAL, and retries for robust access. [18]
    main()
