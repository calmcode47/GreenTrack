# utils.py
from __future__ import annotations

from typing import Dict, Optional, List
from math import isnan

from schemas import ConsumptionData, FootprintBreakdown

# Version tag for factor registry exposed in responses and saved entries
FACTOR_VERSION: str = "v1"  # bump when factors or sources change [1][9]

# Human-readable factor source labels for explainers (document exact citations in docs/sources.md)
FACTOR_SOURCES: Dict[str, str] = {
    "transport": "Our World in Data (transport intensity, gCO₂/km → kg/km)",  # illustrative label [1]
    "electricity": "Our World in Data / Ember (kg CO₂ per kWh)",              # illustrative label [9]
    "diet": "Literature estimate (e.g., kg CO₂ per kg red meat)",             # placeholder label
}

# Default global factors (units noted for clarity)
GLOBAL_FACTORS: Dict[str, float] = {
    "car_kg_per_km": 0.17,           # petrol car ~170 g CO₂/km → 0.17 kg/km [1]
    "bus_kg_per_km": 0.105,          # ~105 g CO₂/km per passenger → 0.105 kg/km [1]
    "train_kg_per_km": 0.035,        # ~35 g CO₂/km per passenger → 0.035 kg/km [1]
    "flight_kg_per_hr": 90.0,        # rough avg per flight hour (simplified), to be refined in docs [4]
    "electricity_kg_per_kwh": 0.47,  # global average, region-specific intensities vary [9]
    "meat_kg_per_kg": 27.0,          # diet intensity (illustrative; cite exact source in docs)
}

# Regional overrides (extend as needed; keys must be UPPER CASE region codes)
REGIONAL_OVERRIDES: Dict[str, Dict[str, float]] = {
    # Electricity examples for demonstration; numbers should be documented and kept in sync with docs
    "EU": {"electricity_kg_per_kwh": 0.25},  # lower grid intensity example [9]
    "US": {"electricity_kg_per_kwh": 0.38},  # mid grid intensity example [9]
    "IN": {"electricity_kg_per_kwh": 0.70},  # higher grid intensity example [9]
}

# Stable order for categories when building explanations
CATEGORY_ORDER: List[str] = ["car", "bus", "train", "flight", "electricity", "meat"]  # [1]


def normalize_region(region: Optional[str]) -> Optional[str]:
    """
    Normalize region code to UPPER CASE known keys.
    Returns None if region is empty or unrecognized to trigger global defaults.
    """
    if not region:
        return None  # [10]
    r = str(region).strip().upper()
    return r if r in REGIONAL_OVERRIDES else None  # [10]


def get_factors(region: Optional[str]) -> Dict[str, float]:
    """
    Merge GLOBAL_FACTORS with any regional overrides, returning a new dict.
    Unknown regions fall back to global factors.
    """
    r = normalize_region(region)  # [10]
    if r:
        merged = dict(GLOBAL_FACTORS)
        merged.update(REGIONAL_OVERRIDES[r])
        return merged  # [1]
    return dict(GLOBAL_FACTORS)  # [1]


def _safe(v: float) -> float:
    """
    Coerce to non-negative float; on invalid, NaN, or negative input, return 0.0.
    """
    try:
        if v is None:
            return 0.0  # [10]
        f = float(v)
        if isnan(f) or f < 0:
            return 0.0  # [10]
        return f  # [10]
    except Exception:
        return 0.0  # [10]


def compute_carbon(data: ConsumptionData, factors: Optional[Dict[str, float]] = None) -> FootprintBreakdown:
    """
    Compute category-wise emissions (kg CO₂) and total using region-aware factors.
    Rounds each category and total to 3 decimals for consistent UI and tests.
    """
    f = factors or get_factors(getattr(data, "region", None))  # [10]

    car_emission = _safe(data.car_km) * f["car_kg_per_km"]           # kg = km × kg/km [1]
    bus_emission = _safe(data.bus_km) * f["bus_kg_per_km"]           # [1]
    train_emission = _safe(data.train_km) * f["train_kg_per_km"]     # [1]
    flight_emission = _safe(data.flight_hrs) * f["flight_kg_per_hr"] # kg = hr × kg/hr [4]
    elec_emission = _safe(data.electricity_kwh) * f["electricity_kg_per_kwh"]  # kg = kWh × kg/kWh [9]
    meat_emission = _safe(data.meat_kg) * f["meat_kg_per_kg"]        # kg = kg × kg/kg

    total = car_emission + bus_emission + train_emission + flight_emission + elec_emission + meat_emission  # [10]

    return FootprintBreakdown(
        car=round(car_emission, 3),
        bus=round(bus_emission, 3),
        train=round(train_emission, 3),
        flight=round(flight_emission, 3),
        electricity=round(elec_emission, 3),
        meat=round(meat_emission, 3),
        total=round(total, 3),
    )  # [10]


def build_explanations(
    data: ConsumptionData,
    f: Dict[str, float],
    b: FootprintBreakdown,
) -> List[Dict[str, object]]:
    """
    Construct human-readable per-category math with short source labels.
    Example item:
      { "category": "car", "formula": "100.0 × 0.17 kg/km = 17.0 kg", "value": 17.0, "source": "Our World in Data ..." }
    """
    items: List[Dict[str, object]] = []  # [10]

    def add(cat: str, raw_value: float, factor_key: str, unit_label: str, source_key: str):
        factor = f[factor_key]
        computed = getattr(b, cat)
        # Use unrounded raw_value × factor and show the rounded computed value for clarity
        formula = f"{_safe(raw_value)} × {factor} {unit_label} = {computed} kg"
        source = FACTOR_SOURCES[source_key]
        items.append({"category": cat, "formula": formula, "value": float(computed), "source": source})  # [10]

    add("car", data.car_km, "car_kg_per_km", "kg/km", "transport")             # [1]
    add("bus", data.bus_km, "bus_kg_per_km", "kg/km", "transport")             # [1]
    add("train", data.train_km, "train_kg_per_km", "kg/km", "transport")       # [1]
    add("flight", data.flight_hrs, "flight_kg_per_hr", "kg/hr", "transport")   # [4]
    add("electricity", data.electricity_kwh, "electricity_kg_per_kwh", "kg/kWh", "electricity")  # [9]
    add("meat", data.meat_kg, "meat_kg_per_kg", "kg/kg", "diet")               # placeholder source label

    # Keep order consistent for UI display
    items.sort(key=lambda d: CATEGORY_ORDER.index(d["category"]))  # [1]
    return items  # [10]


def supported_regions() -> List[str]:
    """
    Return a list of available region codes for factor overrides.
    """
    return list(REGIONAL_OVERRIDES.keys())  # ["EU","US","IN"] by default [9]
