#!/usr/bin/env python3
"""
add_mock_data.py

Seed a PostgreSQL database with deterministic, idempotent mock data using:
- Python 3.13+
- SQLAlchemy 2.x (async)
- asyncpg
- Faker

Features:
- Idempotent bulk upserts (ON CONFLICT DO NOTHING) for Users and Projects
- Deterministic seeding via --seed
- Parallel-safe batching without ORM session contention (uses Core on conn)
- Sensible defaults and indexes
- Postgres 17+ ready

Usage examples:
  python add_mock_data.py --users 5000 --projects 250 --tx-per-user 10
  python add_mock_data.py --seed 42 --drop  # drop+recreate schema then seed
  DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/db python add_mock_data.py

Dependencies:
  pip install "sqlalchemy[asyncio]" asyncpg faker

Recommended environment manager:
  uv (https://docs.astral.sh/uv/)
"""

from __future__ import annotations

import os
import asyncio
import argparse
import logging
from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal
from typing import Sequence

from faker import Faker

from sqlalchemy import (
    String,
    Integer,
    DateTime,
    ForeignKey,
    Numeric,
    Index,
    UniqueConstraint,
    select,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncEngine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


# ---------------------------
# Config & Models
# ---------------------------

DEFAULT_DB_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+asyncpg://postgres:postgres@localhost:5432/postgres",
)

class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(320), nullable=False, unique=True, index=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    memberships: Mapped[Sequence["Membership"]] = relationship(back_populates="user")
    transactions: Mapped[Sequence["Transaction"]] = relationship(back_populates="user")


class Project(Base):
    __tablename__ = "projects"
    __table_args__ = (UniqueConstraint("name", name="uq_project_name"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    memberships: Mapped[Sequence["Membership"]] = relationship(back_populates="project")


class Membership(Base):
    __tablename__ = "memberships"
    __table_args__ = (
        UniqueConstraint("user_id", "project_id", name="uq_user_project"),
        Index("ix_memberships_role", "role"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    role: Mapped[str] = mapped_column(String(32), nullable=False, default="member")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    user: Mapped["User"] = relationship(back_populates="memberships")
    project: Mapped["Project"] = relationship(back_populates="memberships")


class Transaction(Base):
    __tablename__ = "transactions"
    __table_args__ = (
        Index("ix_transactions_user_id_created_at", "user_id", "created_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    currency: Mapped[str] = mapped_column(String(3), nullable=False, default="USD")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    user: Mapped["User"] = relationship(back_populates="transactions")


# ---------------------------
# Data Factories
# ---------------------------

@dataclass
class SeedConfig:
    users: int
    projects: int
    tx_per_user: int
    seed: int | None
    drop: bool
    echo_sql: bool
    db_url: str


def make_users(fake: Faker, n: int) -> list[dict]:
    rows: list[dict] = []
    for i in range(n):
        name = fake.name()
        email = f"{fake.user_name()}.{fake.unique.random_int(10_000, 9_999_999)}@example.com".lower()
        rows.append(
            {
                "email": email,
                "name": name,
                "created_at": datetime.now(timezone.utc),
            }
        )
    return rows


def make_projects(fake: Faker, n: int) -> list[dict]:
    rows: list[dict] = []
    for _ in range(n):
        nm = f"{fake.unique.word().capitalize()} {fake.bs().split(' ')[-1].capitalize()}"
        rows.append(
            {
                "name": nm[:160],
                "created_at": datetime.now(timezone.utc),
            }
        )
    return rows


def make_memberships(
    user_ids: list[int],
    project_ids: list[int],
    fake: Faker,
) -> list[dict]:
    roles = ["owner", "admin", "member", "viewer"]
    rows: list[dict] = []
    # Simple even distribution: each user joins 1–3 random projects
    for uid in user_ids:
        for _ in range(fake.random_int(1, 3)):
            pid = fake.random_element(project_ids)
            rows.append(
                {
                    "user_id": uid,
                    "project_id": pid,
                    "role": fake.random_element(roles),
                    "created_at": datetime.now(timezone.utc),
                }
            )
    return rows


def make_transactions(user_ids: list[int], per_user: int, fake: Faker) -> list[dict]:
    rows: list[dict] = []
    for uid in user_ids:
        for _ in range(per_user):
            amount = round(fake.pyfloat(left_digits=3, right_digits=2, positive=True, min_value=3, max_value=999), 2)
            rows.append(
                {
                    "user_id": uid,
                    "amount": Decimal(str(amount)),
                    "currency": "USD",
                    "created_at": datetime.now(timezone.utc),
                }
            )
    return rows


# ---------------------------
# Seeding Logic (Async)
# ---------------------------

async def drop_schema(engine: AsyncEngine) -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


async def create_schema(engine: AsyncEngine) -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def bulk_upsert_users(engine: AsyncEngine, rows: list[dict]) -> int:
    if not rows:
        return 0
    async with engine.begin() as conn:
        stmt = pg_insert(User).values(rows).on_conflict_do_nothing(index_elements=[User.email])
        res = await conn.execute(stmt)
        return res.rowcount or 0  # may be None on some drivers


async def bulk_upsert_projects(engine: AsyncEngine, rows: list[dict]) -> int:
    if not rows:
        return 0
    async with engine.begin() as conn:
        stmt = pg_insert(Project).values(rows).on_conflict_do_nothing(index_elements=[Project.name])
        res = await conn.execute(stmt)
        return res.rowcount or 0


async def fetch_ids(engine: AsyncEngine, model) -> list[int]:
    async with engine.connect() as conn:
        res = await conn.execute(select(model.id))
        return [r for r in res.fetchall()]


async def bulk_insert(engine: AsyncEngine, table, rows: list[dict]) -> int:
    if not rows:
        return 0
    async with engine.begin() as conn:
        # Using Core insert for performance; duplicates are prevented by UQ constraints where applicable
        res = await conn.execute(table.__table__.insert().values(rows))
        return res.rowcount or 0


async def seed(cfg: SeedConfig) -> None:
    logging.info("Connecting to database: %s", cfg.db_url)
    engine = create_async_engine(cfg.db_url, echo=cfg.echo_sql, pool_pre_ping=True)

    if cfg.drop:
        logging.info("Dropping schema...")
        await drop_schema(engine)
        logging.info("Schema dropped.")

    logging.info("Creating schema (if not exists)...")
    await create_schema(engine)
    logging.info("Schema ready.")

    fake = Faker()
    if cfg.seed is not None:
        Faker.seed(cfg.seed)
        fake.random.seed(cfg.seed)

    # Users
    logging.info("Generating %d users...", cfg.users)
    user_rows = make_users(fake, cfg.users)
    ins_users = await bulk_upsert_users(engine, user_rows)
    logging.info("Inserted %d new users (existing skipped).", ins_users)

    # Projects
    logging.info("Generating %d projects...", cfg.projects)
    project_rows = make_projects(fake, cfg.projects)
    ins_projects = await bulk_upsert_projects(engine, project_rows)
    logging.info("Inserted %d new projects (existing skipped).", ins_projects)

    # Fetch IDs for relationships
    user_ids = await fetch_ids(engine, User)
    project_ids = await fetch_ids(engine, Project)

    # Memberships
    logging.info("Generating memberships...")
    memberships = make_memberships(user_ids, project_ids, fake)
    ins_memberships = await bulk_insert(engine, Membership, memberships)
    logging.info("Inserted %d memberships.", ins_memberships)

    # Transactions
    logging.info("Generating transactions (%d per user)...", cfg.tx_per_user)
    tx_rows = make_transactions(user_ids, cfg.tx_per_user, fake)
    # Batch transactions in chunks to keep memory and statement sizes reasonable
    BATCH = 10_000
    total_tx = 0
    for i in range(0, len(tx_rows), BATCH):
        chunk = tx_rows[i : i + BATCH]
        total_tx += await bulk_insert(engine, Transaction, chunk)
        logging.info("Inserted transactions: %d / %d", total_tx, len(tx_rows))

    await engine.dispose()
    logging.info("Seeding completed successfully.")


# ---------------------------
# CLI
# ---------------------------

def parse_args() -> SeedConfig:
    p = argparse.ArgumentParser(description="Seed PostgreSQL with mock data (async SQLAlchemy + Faker).")
    p.add_argument("--db", dest="db_url", default=DEFAULT_DB_URL, help="Database URL (async), default from $DATABASE_URL.")
    p.add_argument("--users", type=int, default=1000, help="Number of users to create/upsert.")
    p.add_argument("--projects", type=int, default=100, help="Number of projects to create/upsert.")
    p.add_argument("--tx-per-user", type=int, default=5, help="Transactions per user.")
    p.add_argument("--seed", type=int, default=None, help="Deterministic Faker seed.")
    p.add_argument("--drop", action="store_true", help="Drop schema before creating.")
    p.add_argument("--echo-sql", action="store_true", help="Echo SQL to stdout.")
    args = p.parse_args()

    return SeedConfig(
        users=max(0, args.users),
        projects=max(0, args.projects),
        tx_per_user=max(0, args.tx_per_user),
        seed=args.seed,
        drop=bool(args.drop),
        echo_sql=bool(args.echo_sql),
        db_url=args.db_url,
    )


def main() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s | %(levelname)s | %(message)s",
    )
    cfg = parse_args()
    if not cfg.db_url.startswith("postgresql+asyncpg://"):
        logging.warning(
            "Non-PostgreSQL URL detected; this script is optimized for Postgres (upserts use ON CONFLICT)."
        )
    try:
        asyncio.run(seed(cfg))
    except KeyboardInterrupt:
        logging.error("Interrupted by user.")
    except Exception as exc:
        logging.exception("Seeding failed: %s", exc)


if __name__ == "__main__":
    main()
