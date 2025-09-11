# model_utils.py
# Python 3.13+. Pydantic v2 model base, pagination, serialization, and SQLAlchemy helpers.

from __future__ import annotations

import json
import math
import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any, Dict, Generic, Iterable, List, Optional, Sequence, Tuple, Type, TypeVar

from pydantic import BaseModel, ConfigDict, Field
from typing_extensions import Annotated

# Optional SQLAlchemy helpers (imported only when used)
try:
    from sqlalchemy import Select, func, select
except Exception:
    Select = Any  # type: ignore
    func = None   # type: ignore
    select = None # type: ignore


# ----------------------------
# Pydantic v2 base schema
# ----------------------------

class BaseSchema(BaseModel):
    """
    Strict Pydantic v2 base model that supports parsing from ORM attributes
    and forbids unknown fields by default.
    """
    model_config = ConfigDict(
        from_attributes=True,   # replaces v1 orm_mode
        extra="forbid",
        populate_by_name=True,
        str_strip_whitespace=True,
    )


T = TypeVar("T")


def to_schema(schema_type: Type[T], obj: Any) -> T:
    """
    Convert an ORM object (or mapping) to a Pydantic model using from_attributes.
    """
    # Pydantic v2 uses model_validate with from_attributes=True on the model config
    return schema_type.model_validate(obj)


# ----------------------------
# Datetime & ID helpers
# ----------------------------

def now_utc() -> datetime:
    """Return timezone-aware UTC now()."""
    return datetime.now(timezone.utc)


def ensure_utc(dt: datetime) -> datetime:
    """
    Ensure a datetime is timezone-aware (UTC); if naive, assume UTC and set tzinfo.
    """
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def new_uuid() -> uuid.UUID:
    """Generate a UUID4 for identifiers."""
    return uuid.uuid4()


# ----------------------------
# JSON helpers (minimal, no orjson dependency)
# ----------------------------

def _json_default(o: Any) -> Any:
    if isinstance(o, (datetime,)):
        return ensure_utc(o).isoformat()
    if isinstance(o, (uuid.UUID,)):
        return str(o)
    if isinstance(o, (Decimal,)):
        return float(o)
    if isinstance(o, set):
        return list(o)
    # Let Pydantic models serialize themselves
    if isinstance(o, BaseModel):
        return o.model_dump()
    raise TypeError(f"Object of type {type(o).__name__} is not JSON serializable")


def dumps_json(obj: Any) -> str:
    """Serialize Python/Pydantic data to JSON with sane defaults."""
    return json.dumps(obj, default=_json_default, separators=(",", ":"), ensure_ascii=False)


# ----------------------------
# Pagination models & helpers
# ----------------------------

class PageMeta(BaseSchema):
    page: int = Field(1, ge=1)
    size: int = Field(50, ge=1, le=1000)
    total: int = Field(0, ge=0)
    pages: int = Field(0, ge=0)
    has_next: bool = False
    has_prev: bool = False


U = TypeVar("U")


class Page(BaseSchema, Generic[U]):
    items: List[U]
    meta: PageMeta


def make_page(items: Sequence[U], total: int, page: int, size: int) -> Page[U]:
    """
    Construct a Page[T] from items/total/page/size with derived metadata.
    """
    pages = math.ceil(total / size) if size > 0 else 0
    meta = PageMeta(
        page=page,
        size=size,
        total=total,
        pages=pages,
        has_next=page < pages,
        has_prev=page > 1,
    )
    return Page[U](items=list(items), meta=meta)


# ----------------------------
# Ordering parser (safe, allowlist)
# ----------------------------

def parse_ordering(ordering: str, allowed: Dict[str, Any]) -> List[Any]:
    """
    Parse comma-separated ordering like 'name,-created_at' into SQLAlchemy columns,
    constrained by an allowlist mapping { 'name': Model.name, 'created_at': Model.created_at }.
    """
    result: List[Any] = []
    if not ordering:
        return result
    parts = [p.strip() for p in ordering.split(",") if p.strip()]
    for p in parts:
        desc = p.startswith("-")
        key = p[1:] if desc else p
        col = allowed.get(key)
        if col is None:
            # ignore unknown fields to avoid SQL injection vectors
            continue
        result.append(col.desc() if desc else col.asc())
    return result


# ----------------------------
# SQLAlchemy helpers
# ----------------------------

def count_select(stmt: "Select") -> "Select":
    """
    Build a SELECT COUNT(*) that respects filters by counting over a subquery.

    Using COUNT(*) over a subquery preserves WHERE/JOIN filters and avoids
    ORM Query.count() pitfalls while aligning with 2.0-style Core queries.
    """
    # select(func.count()).select_from(stmt.subquery()) is a robust pattern
    return select(func.count()).select_from(stmt.subquery())  # type: ignore[call-arg]


def paginate_stmt(stmt: "Select", page: int, size: int) -> "Select":
    """
    Apply limit/offset to a Select for page/size (1-based page).
    """
    if page < 1:
        page = 1
    if size < 1:
        size = 1
    offset = (page - 1) * size
    return stmt.limit(size).offset(offset)
