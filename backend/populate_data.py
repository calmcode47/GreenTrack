#!/usr/bin/env python3
# populate_data.py
# Python 3.13+. Load JSON/NDJSON/YAML fixtures (or generate via Faker) into PostgreSQL with async SQLAlchemy + Postgres upserts.

from __future__ import annotations

import os
import sys
import json
import math
import argparse
import asyncio
import logging
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

from sqlalchemy import MetaData, Table, select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncEngine

# Local DB module (engine and Base metadata)
from db import engine, Base  # assumes db.py from this project exposes engine/Base

# Optional: YAML and Faker
try:
    import yaml  # PyYAML
except Exception:
    yaml = None  # type: ignore

try:
    from faker import Faker
except Exception:
    Faker = None  # type: ignore


# ----------------------------
# IO helpers
# ----------------------------

def infer_format(path: Path, explicit: Optional[str]) -> str:
    if explicit:
        return explicit.lower()
    ext = path.suffix.lower()
    if ext in (".json",):
        return "json"
    if ext in (".ndjson", ".jsonl"):
        return "ndjson"
    if ext in (".yml", ".yaml"):
        return "yaml"
    raise ValueError(f"Unsupported file format: {path}")


def load_records(path: Path, fmt: str) -> List[Dict[str, Any]]:
    if fmt == "json":
        with path.open("r", encoding="utf-8") as f:
            data = json.load(f)
        if not isinstance(data, list):
            raise ValueError("JSON must be an array of objects")
        return data
    if fmt == "ndjson":
        rows: List[Dict[str, Any]] = []
        with path.open("r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                rows.append(json.loads(line))
        return rows
    if fmt == "yaml":
        if yaml is None:
            raise RuntimeError("PyYAML not installed; pip install pyyaml")
        with path.open("r", encoding="utf-8") as f:
            data = yaml.safe_load(f)
        if not isinstance(data, list):
            raise ValueError("YAML must be a list of mappings")
        return data
    raise ValueError(f"Unsupported fmt: {fmt}")


# ----------------------------
# Reflection helpers
# ----------------------------

async def reflect_table(async_engine: AsyncEngine, table_name: str) -> Table:
    """
    Reflect a table definition from the database for safe column mapping.
    """
    async with async_engine.begin() as conn:
        def _reflect(sync_conn):
            md = MetaData(naming_convention=Base.metadata.naming_convention or None)
            return Table(table_name, md, autoload_with=sync_conn)
        tbl = await conn.run_sync(_reflect)
        return tbl


def project_rows_to_columns(rows: List[Dict[str, Any]], columns: Sequence[str]) -> List[Dict[str, Any]]:
    """
    Keep only keys that match actual table columns to avoid unexpected insert errors.
    """
    colset = set(columns)
    out: List[Dict[str, Any]] = []
    for r in rows:
        out.append({k: v for k, v in r.items() if k in colset})
    return out


# ----------------------------
# Faker generator (optional)
# ----------------------------

def generate_rows_with_faker(table: Table, count: int, seed: Optional[int]) -> List[Dict[str, Any]]:
    if Faker is None:
        raise RuntimeError("Faker not installed; pip install Faker")
    fake = Faker()
    if seed is not None:
        Faker.seed(seed)
        fake.random.seed(seed)

    rows: List[Dict[str, Any]] = []
    cols = [c.name for c in table.columns if not getattr(c, "autoincrement", False)]
    for _ in range(count):
        rec: Dict[str, Any] = {}
        for name in cols:
            lname = name.lower()
            if "email" in lname:
                rec[name] = fake.unique.email()
            elif lname in ("name",) or lname.endswith("_name"):
                rec[name] = fake.name()
            elif "phone" in lname:
                rec[name] = fake.phone_number()
            elif "address" in lname:
                rec[name] = fake.address()
            elif "city" in lname:
                rec[name] = fake.city()
            elif "country" in lname:
                rec[name] = fake.country()
            elif "created" in lname or "updated" in lname or lname.endswith("_at"):
                rec[name] = fake.date_time_this_decade()
            elif "amount" in lname or "price" in lname or "total" in lname:
                rec[name] = round(fake.pyfloat(left_digits=3, right_digits=2, positive=True, min_value=1, max_value=9999), 2)
            elif lname.endswith("_id"):
                rec[name] = fake.random_int(1, 1_000_000)
            else:
                rec[name] = fake.word()
        rows.append(rec)
    return rows


# ----------------------------
# Upsert / insert logic
# ----------------------------

async def bulk_upsert_table(
    table: Table,
    rows: List[Dict[str, Any]],
    conflict_cols: Sequence[str] | None,
    update_cols: Sequence[str] | None,
    batch_size: int,
) -> int:
    """
    Execute INSERT ... ON CONFLICT for rows in batches, returning the number of attempted inserts.
    """
    if not rows:
        return 0

    total = 0
    for i in range(0, len(rows), batch_size):
        chunk = rows[i : i + batch_size]
        stmt = pg_insert(table).values(chunk)
        if conflict_cols:
            if update_cols:
                stmt = stmt.on_conflict_do_update(
                    index_elements=list(conflict_cols),
                    set_={c: getattr(stmt.excluded, c) for c in update_cols},
                )
            else:
                stmt = stmt.on_conflict_do_nothing(index_elements=list(conflict_cols))
        async with engine.begin() as conn:
            await conn.execute(stmt)
        total += len(chunk)
    return total


# ----------------------------
# CLI / main
# ----------------------------

def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description="Populate a PostgreSQL table from fixtures with async SQLAlchemy and upserts.")
    p.add_argument("--table", required=True, help="Target table name (schema.table or table).")
    p.add_argument("--file", help="Fixture file (.json, .ndjson/.jsonl, .yml/.yaml).")
    p.add_argument("--format", choices=["json", "ndjson", "yaml", "auto"], default="auto", help="Input format; auto by extension.")
    p.add_argument("--batch-size", type=int, default=5000, help="Batch size.")
    p.add_argument("--conflict-cols", nargs="*", help="Columns to use as ON CONFLICT target.")
    p.add_argument("--update-cols", nargs="*", help="Columns to update on conflict; omit for DO NOTHING.")
    p.add_argument("--generate", type=int, default=0, help="Generate N rows with Faker instead of reading a file.")
    p.add_argument("--seed", type=int, default=None, help="Deterministic Faker seed.")
    return p.parse_args()


async def main_async(args: argparse.Namespace) -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")

    table = await reflect_table(engine, args.table)

    if args.generate > 0:
        rows = generate_rows_with_faker(table, args.generate, args.seed)
    else:
        if not args.file:
            raise ValueError("Either --file or --generate is required")
        path = Path(args.file)
        fmt = infer_format(path, None if args.format == "auto" else args.format)
        raw_rows = load_records(path, fmt)
        rows = project_rows_to_columns(raw_rows, [c.name for c in table.columns])

    # If update-cols unspecified but conflict-cols present, default to updating all non-conflict writeable columns
    conflict_cols = args.conflict_cols or []
    update_cols = args.update_cols
    if conflict_cols and update_cols is None:
        non_conflict = [c.name for c in table.columns if c.name not in set(conflict_cols)]
        # exclude primary key if it overlaps, and exclude generated/identity columns
        update_cols = [c for c in non_conflict if not getattr(table.c[c].server_default, "arg", None)]

    inserted = await bulk_upsert_table(
        table=table,
        rows=rows,
        conflict_cols=conflict_cols,
        update_cols=update_cols,
        batch_size=args.batch_size,
    )
    logging.info("Processed %d rows into %s.", inserted, args.table)


def main() -> None:
    args = parse_args()
    try:
        asyncio.run(main_async(args))
    except KeyboardInterrupt:
        print("Interrupted.", file=sys.stderr)


if __name__ == "__main__":
    main()
