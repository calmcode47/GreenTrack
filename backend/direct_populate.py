#!/usr/bin/env python3
# direct_populate.py
# Python 3.13+ bulk ingestion for PostgreSQL using asyncpg COPY paths, with optional upsert.
from __future__ import annotations

import os
import csv
import json
import uuid
import math
import argparse
import asyncio
import logging
from pathlib import Path
from typing import AsyncIterator, Iterator, Iterable, Sequence, Optional, List, Dict, Any

import asyncpg


def getenv_bool(name: str, default: bool = False) -> bool:
    v = os.getenv(name)
    if v is None:
        return default
    return v.lower() in ("1", "true", "yes", "on")


# Environment / defaults
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:postgres@localhost:5432/postgres",  # note: raw asyncpg DSN (no +asyncpg)
)
DB_APP_NAME = os.getenv("DB_APP_NAME", "direct-populate")
DB_STATEMENT_TIMEOUT_MS = int(os.getenv("DB_STATEMENT_TIMEOUT_MS", "60000"))  # 60s
DB_COMMAND_TIMEOUT_S = float(os.getenv("DB_COMMAND_TIMEOUT_S", "120"))        # 120s
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")


def infer_format(file: Path, explicit: Optional[str]) -> str:
    if explicit:
        return explicit.lower()
    ext = file.suffix.lower()
    if ext in (".csv",):
        return "csv"
    if ext in (".ndjson", ".jsonl"):
        return "ndjson"
    raise ValueError(f"Unsupported or unknown format for {file}")


def validate_ident(name: str) -> str:
    # Minimal identifier validation; add stricter rules as needed.
    if not name or any(c in name for c in ('"', ";")):
        raise ValueError(f"Unsafe identifier: {name!r}")
    return f'"{name}"'


def iter_csv_records(
    file: Path,
    columns: Optional[Sequence[str]],
    delimiter: str = ",",
    encoding: str = "utf-8",
) -> Iterator[Sequence[Any]]:
    with file.open("r", encoding=encoding, newline="") as f:
        reader = csv.DictReader(f, delimiter=delimiter)
        source_cols = reader.fieldnames or []
        if not source_cols:
            raise ValueError("CSV has no header row")
        if columns is None:
            columns = source_cols
        for row in reader:
            yield [row.get(col) for col in columns]


def iter_ndjson_records(
    file: Path,
    columns: Sequence[str],
    encoding: str = "utf-8",
) -> Iterator[Sequence[Any]]:
    if not columns:
        raise ValueError("NDJSON requires --columns to define order")
    with file.open("r", encoding=encoding) as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            obj = json.loads(line)
            yield [obj.get(col) for col in columns]


async def copy_batches(
    conn: asyncpg.Connection,
    table: str,
    columns: Sequence[str],
    record_iter: Iterable[Sequence[Any]],
    batch_size: int = 5000,
) -> int:
    total = 0
    batch: List[Sequence[Any]] = []
    async def flush():
        nonlocal total, batch
        if not batch:
            return
        await conn.copy_records_to_table(table, records=batch, columns=list(columns))
        total += len(batch)
        batch = []

    for rec in record_iter:
        batch.append(rec)
        if len(batch) >= batch_size:
            await flush()
    await flush()
    return total


async def upsert_via_staging(
    conn: asyncpg.Connection,
    target_table: str,
    columns: Sequence[str],
    record_iter: Iterable[Sequence[Any]],
    conflict_cols: Sequence[str],
    update_cols: Optional[Sequence[str]],
    batch_size: int = 5000,
) -> int:
    # Create a temp table LIKE target to avoid schema drift issues and preserve types.
    staging = f"staging_{uuid.uuid4().hex}"
    q_target = validate_ident(target_table)
    q_stage = validate_ident(staging)
    col_idents = [validate_ident(c) for c in columns]
    conflict_idents = [validate_ident(c) for c in conflict_cols]
    update_idents = [validate_ident(c) for c in (update_cols or [])]

    await conn.execute(f'CREATE TEMP TABLE {q_stage} (LIKE {q_target} INCLUDING ALL) ON COMMIT DROP;')

    # COPY into staging
    inserted = await copy_batches(conn, staging, columns, record_iter, batch_size=batch_size)

    # Build MERGE via INSERT...ON CONFLICT
    cols_csv = ", ".join(col_idents)
    conflict_csv = ", ".join(conflict_idents)
    if update_idents:
        set_list = ", ".join(f"{c}=EXCLUDED.{c.strip()}" for c in update_idents)
        merge_sql = f'INSERT INTO {q_target} ({cols_csv}) SELECT {cols_csv} FROM {q_stage} ON CONFLICT ({conflict_csv}) DO UPDATE SET {set_list};'
    else:
        merge_sql = f'INSERT INTO {q_target} ({cols_csv}) SELECT {cols_csv} FROM {q_stage} ON CONFLICT ({conflict_csv}) DO NOTHING;'

    await conn.execute(merge_sql)
    return inserted


async def main_async(args: argparse.Namespace) -> None:
    logging.basicConfig(
        level=getattr(logging, LOG_LEVEL.upper(), logging.INFO),
        format="%(asctime)s | %(levelname)s | %(message)s",
    )
    file = Path(args.file)
    if not file.exists():
        raise FileNotFoundError(file)

    fmt = infer_format(file, args.format)
    columns: Optional[List[str]] = args.columns or None
    if columns:
        columns = [c.strip() for c in columns if c.strip()]

    if fmt == "csv":
        record_iter: Iterable[Sequence[Any]] = iter_csv_records(file, columns, delimiter=args.delimiter)
        # If columns unspecified, CSV header will be used
        if columns is None:
            with file.open("r", encoding="utf-8", newline="") as f:
                reader = csv.DictReader(f, delimiter=args.delimiter)
                header = reader.fieldnames or []
                columns = header
    elif fmt == "ndjson":
        if not columns:
            raise ValueError("NDJSON requires --columns")
        record_iter = iter_ndjson_records(file, columns)
    else:
        raise ValueError(f"Unsupported format: {fmt}")

    # Connect with server_settings for timeouts and application_name
    conn = await asyncpg.connect(
        dsn=DATABASE_URL,
        command_timeout=DB_COMMAND_TIMEOUT_S,
        server_settings={
            "application_name": DB_APP_NAME,
            "statement_timeout": str(DB_STATEMENT_TIMEOUT_MS),
        },
    )
    try:
        # Optional: session-level timeout tightening
        if args.session_timeout_ms:
            await conn.execute(f"SET LOCAL statement_timeout = {int(args.session_timeout_ms)}")

        if args.upsert_keys:
            logging.info("Upserting via staging into %s ...", args.table)
            count = await upsert_via_staging(
                conn=conn,
                target_table=args.table,
                columns=columns or [],
                record_iter=record_iter,
                conflict_cols=args.upsert_keys,
                update_cols=args.update_columns,
                batch_size=args.batch_size,
            )
        else:
            logging.info("Bulk inserting into %s ...", args.table)
            count = await copy_batches(
                conn=conn,
                table=args.table,
                columns=columns or [],
                record_iter=record_iter,
                batch_size=args.batch_size,
            )

        logging.info("Processed %d rows into %s.", count, args.table)
    finally:
        await conn.close()


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description="Directly populate a PostgreSQL table from CSV/NDJSON (async, COPY).")
    p.add_argument("--table", required=True, help='Target table name (e.g., "public.users").')
    p.add_argument("--file", required=True, help="Path to input file (.csv, .ndjson/.jsonl).")
    p.add_argument("--format", choices=["csv", "ndjson", "auto"], default="auto", help="Input format (auto by extension).")
    p.add_argument("--columns", nargs="*", help="Column order to load, default: CSV header for CSV; required for NDJSON.")
    p.add_argument("--delimiter", default=",", help="CSV delimiter, default ','.")
    p.add_argument("--batch-size", type=int, default=5000, help="Batch size for COPY chunks.")
    p.add_argument("--session-timeout-ms", type=int, default=0, help="Optional SET LOCAL statement_timeout override per run.")
    p.add_argument("--upsert-keys", nargs="*", help="ON CONFLICT key columns, enables staging upsert.")
    p.add_argument("--update-columns", nargs="*", help="Columns to update on conflict; omit for DO NOTHING.")
    return p.parse_args()


def main() -> None:
    args = parse_args()
    try:
        asyncio.run(main_async(args))
    except KeyboardInterrupt:
        print("Interrupted.")

if __name__ == "__main__":
    main()
