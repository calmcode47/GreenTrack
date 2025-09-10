# schemas.py
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict

class ConsumptionData(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    car_km: float = Field(0.0, ge=0, description="Kilometers driven by car in the period")
    bus_km: float = Field(0.0, ge=0, description="Kilometers by bus in the period")
    train_km: float = Field(0.0, ge=0, description="Kilometers by train in the period")
    flight_hrs: float = Field(0.0, ge=0, description="Flight hours in the period")
    electricity_kwh: float = Field(0.0, ge=0, description="Electricity consumption in kWh")
    meat_kg: float = Field(0.0, ge=0, description="Kilograms of red meat consumed")

    # Optional future-proof fields
    region: Optional[str] = Field(default=None, description="Region code for emission factors, e.g., 'EU', 'US', 'IN'")
    unit_period: Optional[str] = Field(default="weekly", description="Period of data: daily/weekly/monthly")

class FootprintBreakdown(BaseModel):
    car: float
    bus: float
    train: float
    flight: float
    electricity: float
    meat: float
    total: float

class CalculateResponse(BaseModel):
    breakdown: FootprintBreakdown
    message: str = "calculated successfully"

class RecommendationItem(BaseModel):
    title: str
    reason: str
    estimated_saving_kg: float

class RecommendationsResponse(BaseModel):
    recommendations: list[RecommendationItem]
