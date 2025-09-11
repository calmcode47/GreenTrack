# schemas.py
# Python 3.13+. Pydantic v2 schemas for API I/O with strict configs, ORM serialization, and helpful utilities.

from __future__ import annotations

from datetime import datetime, timezone
from decimal import Decimal
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, computed_field, field_serializer

# If model_utils.py is present (as provided earlier), you can also import BaseSchema/Page there.
# Here we keep schemas.py self-contained.


class BaseSchema(BaseModel):
    """
    Strict Pydantic v2 base model with ORM attribute support.
    """
    model_config = ConfigDict(
        from_attributes=True,     # replaces v1 orm_mode
        extra="forbid",
        populate_by_name=True,
        str_strip_whitespace=True,
        ser_json_inf_nan="null",  # be explicit on NaN/Inf
    )

    # Common JSON serializers
    @field_serializer("created_at", "updated_at", check_fields=False)
    def _ser_dt(self, v: Optional[datetime], _info):
        if v is None:
            return None
        # Ensure ISO 8601 with timezone
        if v.tzinfo is None:
            v = v.replace(tzinfo=timezone.utc)
        return v.astimezone(timezone.utc).isoformat()

    @field_serializer("id", check_fields=False)
    def _ser_uuid(self, v: Optional[UUID], _info):
        return str(v) if v is not None else None

    @field_serializer("amount", check_fields=False)
    def _ser_decimal(self, v: Optional[Decimal], _info):
        return float(v) if v is not None else None


# ---------- User ----------

class UserBase(BaseSchema):
    email: str = Field(..., max_length=320)
    name: str = Field(..., max_length=160)


class UserCreate(UserBase):
    pass


class UserUpdate(BaseSchema):
    name: Optional[str] = Field(None, max_length=160)


class UserRead(UserBase):
    id: int
    created_at: datetime

    @computed_field  # included in output; computed at serialization time
    @property
    def first_name(self) -> Optional[str]:
        parts = (self.name or "").split()
        return parts if parts else None

    @computed_field
    @property
    def last_name(self) -> Optional[str]:
        parts = (self.name or "").split(maxsplit=1)
        return parts[22] if len(parts) == 2 else None


# ---------- Project ----------

class ProjectBase(BaseSchema):
    name: str = Field(..., max_length=160)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseSchema):
    name: Optional[str] = Field(None, max_length=160)


class ProjectRead(ProjectBase):
    id: int
    created_at: datetime


# ---------- Membership ----------

class MembershipBase(BaseSchema):
    user_id: int
    project_id: int
    role: str = Field(..., max_length=32)


class MembershipCreate(MembershipBase):
    pass


class MembershipRead(MembershipBase):
    id: int
    created_at: datetime


# ---------- Transaction ----------

class TransactionBase(BaseSchema):
    user_id: int
    amount: Decimal = Field(..., ge=0)
    currency: str = Field("USD", min_length=3, max_length=3)


class TransactionCreate(TransactionBase):
    pass


class TransactionRead(TransactionBase):
    id: int
    created_at: datetime

    @computed_field
    @property
    def month_label(self) -> str:
        """
        Helpful for charting: 'Mon YYYY' label derived from created_at.
        """
        dt = self.created_at
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.strftime("%b %Y")


# ---------- Chart payloads (for react-chartjs-2) ----------

class ChartDataset(BaseSchema):
    label: str
    data: List[float]


class ChartData(BaseSchema):
    labels: List[str]
    datasets: List[ChartDataset]


# ---------- AI payloads (optional centralization) ----------

class AIRequest(BaseSchema):
    prompt: str = Field(..., min_length=1)
    system: Optional[str] = None
    temperature: float = Field(0.2, ge=0.0, le=2.0)
    extra: Optional[Dict[str, Any]] = None


class AIResponse(BaseSchema):
    text: str


# ---------- Pagination primitives ----------

class PageMeta(BaseSchema):
    page: int = Field(1, ge=1)
    size: int = Field(50, ge=1, le=1000)
    total: int = Field(0, ge=0)
    pages: int = Field(0, ge=0)
    has_next: bool = False
    has_prev: bool = False


class PageUsers(BaseSchema):
    items: List[UserRead]
    meta: PageMeta


class PageProjects(BaseSchema):
    items: List[ProjectRead]
    meta: PageMeta


class PageTransactions(BaseSchema):
    items: List[TransactionRead]
    meta: PageMeta


# ---------- Query parameter schemas (optional) ----------

class ListParams(BaseSchema):
    page: int = Field(1, ge=1)
    size: int = Field(50, ge=1, le=1000)
    search: Optional[str] = None
    ordering: Optional[str] = Field(
        default=None,
        description="Comma-separated ordering, e.g. 'name,-created_at'",
    )
