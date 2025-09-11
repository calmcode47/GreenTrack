# schemas.py
from __future__ import annotations

from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict


class ConsumptionData(BaseModel):
    """
    Inputs for footprint calculation.
    All numeric fields are non-negative floats representing totals over the chosen period.
    """
    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
        validate_default=True,
        json_schema_extra={
            "examples": [
                {
                    "car_km": 100.0,
                    "bus_km": 20.0,
                    "train_km": 10.0,
                    "flight_hrs": 0.0,
                    "electricity_kwh": 180.0,
                    "meat_kg": 3.0,
                    "region": "IN",
                    "unit_period": "weekly",
                }
            ]
        },
    )

    car_km: float = Field(0.0, ge=0, description="Kilometers driven by car in the period")
    bus_km: float = Field(0.0, ge=0, description="Kilometers by bus in the period")
    train_km: float = Field(0.0, ge=0, description="Kilometers by train in the period")
    flight_hrs: float = Field(0.0, ge=0, description="Flight hours in the period")
    electricity_kwh: float = Field(0.0, ge=0, description="Electricity consumption in kWh")
    meat_kg: float = Field(0.0, ge=0, description="Kilograms of red meat consumed")

    region: Optional[str] = Field(
        default=None,
        description="Region code for emission factors, e.g., 'EU', 'US', 'IN'",
        examples=["EU", "US", "IN"],
    )
    unit_period: Optional[str] = Field(
        default="weekly",
        description="Period of data: daily/weekly/monthly",
        examples=["daily", "weekly", "monthly"],
    )


class FootprintBreakdown(BaseModel):
    """
    Category-wise emissions and total, in kilograms of CO₂.
    """
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "car": 17.0,
                    "bus": 2.1,
                    "train": 0.35,
                    "flight": 0.0,
                    "electricity": 84.6,
                    "meat": 81.0,
                    "total": 185.05,
                }
            ]
        }
    )

    car: float
    bus: float
    train: float
    flight: float
    electricity: float
    meat: float
    total: float


class Explanation(BaseModel):
    """
    Human-readable math and provenance for each category.
    Example: "100.0 × 0.17 kg/km = 17.0 kg", source "Our World in Data".
    """
    category: str = Field(description="Category name, e.g. car, bus, train, flight, electricity, meat")
    formula: str = Field(description="String showing the exact math performed")
    value: float = Field(description="Computed kg CO₂ for this category")
    source: str = Field(description="Short source label for the factor used")


class CalculateResponse(BaseModel):
    """
    Footprint calculation response.
    The additional fields 'factor_version' and 'explanations' are optional and additive,
    so existing clients that only read 'breakdown' and 'message' continue to work.
    """
    breakdown: FootprintBreakdown
    message: str = "calculated successfully"

    # Optional, additive metadata (safe if backend omits them)
    factor_version: Optional[str] = Field(
        default=None, description="Version tag of emission factor registry used"
    )
    explanations: Optional[List[Explanation]] = Field(
        default=None, description="Per-category math details and factor source labels"
    )


class RecommendationItem(BaseModel):
    """
    One explainable recommendation item.
    """
    title: str
    reason: str
    estimated_saving_kg: float = Field(ge=0, description="Estimated weekly saving in kg CO₂")


class RecommendationsResponse(BaseModel):
    """
    Up to 3 recommendations for reducing emissions, ordered by impact.
    """
    recommendations: List[RecommendationItem]


# Optional: Auth-related schemas (non-breaking additions)
class SignupRequest(BaseModel):
    """
    Signup payload for creating a user.
    """
    model_config = ConfigDict(extra="forbid")
    username: str = Field(min_length=3, max_length=64)
    password: str = Field(min_length=6, max_length=128)


class TokenResponse(BaseModel):
    """
    OAuth2 Password flow token response.
    """
    access_token: str
    token_type: str = "bearer"
