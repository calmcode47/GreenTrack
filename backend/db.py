# db.py
# Python 3.13+, SQLAlchemy 2.x async engine/session for PostgreSQL (asyncpg).
from __future__ import annotations

import os
from contextlib import asynccontextmanager
from typing import AsyncIterator, Optional

from sqlalchemy.ext.asyncio import (
    create_async_engine,
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
)
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import MetaData, text
from sqlalchemy.pool import NullPool

# ----------------------------
# Environment & metadata
# ----------------------------

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite+aiosqlite:///./greentrack.db",
)

# Connection pool tuning
DB_POOL_SIZE = int(os.getenv("DB_POOL_SIZE", "10"))
DB_MAX_OVERFLOW = int(os.getenv("DB_MAX_OVERFLOW", "20"))
DB_POOL_RECYCLE_S = int(os.getenv("DB_POOL_RECYCLE_S", "1800"))  # recycle stale conns
DB_USE_NULLPOOL = os.getenv("DB_USE_NULLPOOL", "0") == "1"       # set to 1 for PgBouncer

# Statement timeout & application name (database-level)
DB_STATEMENT_TIMEOUT_MS = os.getenv("DB_STATEMENT_TIMEOUT_MS", "30000")  # 30s
DB_APP_NAME = os.getenv("DB_APP_NAME", "backend-service")

# Driver-side command timeout (application-level)
DB_COMMAND_TIMEOUT_S = float(os.getenv("DB_COMMAND_TIMEOUT_S", "60"))

# SQLAlchemy echo
DB_ECHO = os.getenv("DB_ECHO", "0") == "1"

# Naming conventions for deterministic constraint names (nice with Alembic)
NAMING_CONVENTIONS = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}
metadata = MetaData(naming_convention=NAMING_CONVENTIONS)


class Base(DeclarativeBase):
    metadata = metadata


# ----------------------------
# Engine & session factory
# ----------------------------

def _engine_options() -> dict:
    """
    Database engine options that work with both SQLite and PostgreSQL
    """
    pool_kwargs = {
        "pool_pre_ping": True,
        "echo": DB_ECHO,
    }
    
    # SQLite-specific configuration
    if "sqlite" in DATABASE_URL:
        pool_kwargs["connect_args"] = {
            "check_same_thread": False,  # Allow SQLite to be used across threads
        }
    else:
        # PostgreSQL-specific configuration
        pool_kwargs.update({
            "pool_recycle": DB_POOL_RECYCLE_S,
            "connect_args": {
                "command_timeout": DB_COMMAND_TIMEOUT_S,
                "server_settings": {
                    "application_name": DB_APP_NAME,
                    "statement_timeout": str(DB_STATEMENT_TIMEOUT_MS),
                },
            },
        })
        
        if DB_USE_NULLPOOL:
            pool_kwargs["poolclass"] = NullPool
        else:
            pool_kwargs["pool_size"] = DB_POOL_SIZE
            pool_kwargs["max_overflow"] = DB_MAX_OVERFLOW
    
    return pool_kwargs


engine: AsyncEngine = create_async_engine(DATABASE_URL, **_engine_options())

AsyncSessionMaker = async_sessionmaker(
    engine,
    expire_on_commit=False,  # avoid implicit lazy refresh after commit in asyncio
    autoflush=False,
)


# ----------------------------
# Session scopes & helpers
# ----------------------------

@asynccontextmanager
async def session_scope() -> AsyncIterator[AsyncSession]:
    """
    Non-transactional session scope. Closes the session when done.
    Usage:
      async with session_scope() as session:
          ...
    """
    session = AsyncSessionMaker()
    try:
        yield session
    finally:
        await session.close()


@asynccontextmanager
async def transactional_session() -> AsyncIterator[AsyncSession]:
    """
    Transactional scope with automatic begin/commit and rollback on errors.
    Usage:
      async with transactional_session() as session:
          # write queries
          ...
    """
    async with session_scope() as session:
        try:
            async with session.begin():
                yield session
        except Exception:
            await session.rollback()
            raise


# FastAPI dependency (optional)
async def get_session() -> AsyncIterator[AsyncSession]:
    """
    FastAPI dependency example:
      from fastapi import Depends
      async def handler(db: AsyncSession = Depends(get_session)): ...
    """
    async with session_scope() as session:
        yield session


async def ping_db(timeout_s: Optional[float] = None) -> bool:
    """
    Lightweight connectivity/permissions check. Returns True on success.
    """
    try:
        async with engine.connect() as conn:
            if timeout_s:
                await conn.exec_driver_sql(f"SET LOCAL statement_timeout = {int(timeout_s*1000)}")
            await conn.execute(text("SELECT 1"))
        return True
    except Exception:
        return False


async def init_db(create: bool = False) -> None:
    """
    Initialize metadata for simple apps. Prefer Alembic migrations in production.
    """
    if create:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)


async def close_db() -> None:
    """Dispose engine pool on shutdown."""
    await engine.dispose()


# Optional: Alembic programmatic hook (if alembic is installed)
async def run_migrations(alembic_ini_path: str = "alembic.ini", revision: str = "head") -> None:
    """
    Run Alembic migrations programmatically. Use in CI/CD or bootstrap scripts.
    """
    try:
        from alembic import command
        from alembic.config import Config
    except Exception as exc:  # pragma: no cover
        raise RuntimeError("Alembic not installed. pip install alembic") from exc

    cfg = Config(alembic_ini_path)
    # Optionally, pass SQLAlchemy URL dynamically:
    if cfg.get_main_option("sqlalchemy.url") in (None, "", "placeholder"):
        cfg.set_main_option("sqlalchemy.url", DATABASE_URL.replace("+asyncpg", ""))  # Alembic expects sync URL
    command.upgrade(cfg, revision)
