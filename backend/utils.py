# utils.py
from typing import Dict, Optional
from math import isnan
from schemas import ConsumptionData, FootprintBreakdown

# Baseline emission factors (documented in /docs/sources.md)
GLOBAL_FACTORS = {
    "car_kg_per_km": 0.17,       # petrol car ~170 g/km
    "bus_kg_per_km": 0.105,
    "train_kg_per_km": 0.035,
    "flight_kg_per_hr": 90.0,    # rough average per flight-hour
    "electricity_kg_per_kwh": 0.47,
    "meat_kg_per_kg": 27.0
}

REGIONAL_OVERRIDES: Dict[str, Dict[str, float]] = {
    # Example regional electricity intensities; extend as needed
    "EU": {"electricity_kg_per_kwh": 0.25},
    "US": {"electricity_kg_per_kwh": 0.38},
    "IN": {"electricity_kg_per_kwh": 0.7},
}

def get_factors(region: Optional[str]) -> Dict[str, float]:
    if region and region.upper() in REGIONAL_OVERRIDES:
        return {**GLOBAL_FACTORS, **REGIONAL_OVERRIDES[region.upper()]}
    return dict(GLOBAL_FACTORS)

def _safe(v: float) -> float:
    try:
        if v is None or isnan(float(v)) or float(v) < 0:
            return 0.0
        return float(v)
    except Exception:
        return 0.0

def compute_carbon(data: ConsumptionData, factors: Optional[Dict[str, float]] = None) -> FootprintBreakdown:
    f = factors or get_factors(data.region)

    car_emission = _safe(data.car_km) * f["car_kg_per_km"]
    bus_emission = _safe(data.bus_km) * f["bus_kg_per_km"]
    train_emission = _safe(data.train_km) * f["train_kg_per_km"]
    flight_emission = _safe(data.flight_hrs) * f["flight_kg_per_hr"]
    elec_emission = _safe(data.electricity_kwh) * f["electricity_kg_per_kwh"]
    meat_emission = _safe(data.meat_kg) * f["meat_kg_per_kg"]

    total = car_emission + bus_emission + train_emission + flight_emission + elec_emission + meat_emission

    return FootprintBreakdown(
        car=round(car_emission, 3),
        bus=round(bus_emission, 3),
        train=round(train_emission, 3),
        flight=round(flight_emission, 3),
        electricity=round(elec_emission, 3),
        meat=round(meat_emission, 3),
        total=round(total, 3)
    )
