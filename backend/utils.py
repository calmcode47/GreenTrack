# utils.py
from __future__ import annotations

from functools import lru_cache
from typing import Dict, Optional, List
from math import isnan

from schemas import ConsumptionData, FootprintBreakdown

# Version tag for factor registry exposed in responses and saved entries
# Bump when factors or sources change
FACTOR_VERSION: str = "v1"

# Human-readable factor source labels for explainers (document exact citations in docs/sources.md)
FACTOR_SOURCES: Dict[str, str] = {
    # Transport intensities per passenger-km commonly summarized by Our World in Data:
    # ~170 gCO2/km car; ~105 gCO2/km bus; ~35 gCO2/km train (values vary by fleet/occupancy).
    "transport": "Our World in Data (transport intensity, gCO₂/km → kg/km)",
    # Electricity grid intensity varies by region; global long-run averages often ~0.45–0.50 kg/kWh.
    "electricity": "Our World in Data / sector reports (kg CO₂ per kWh)",
    # Diet intensity placeholder; beef medians often ~25 kgCO₂e/kg though ranges vary widely.
    "diet": "Literature estimate (e.g., kg CO₂e per kg red meat)",
}

# Default global factors (units noted for clarity)
# These are illustrative defaults and should be kept in sync with docs/sources.md.
GLOBAL_FACTORS: Dict[str, float] = {
    "car_kg_per_km": 0.17,            # petrol car ~170 g CO₂/km → 0.17 kg/km
    "bus_kg_per_km": 0.105,           # ~105 g CO₂/km per passenger → 0.105 kg/km
    "train_kg_per_km": 0.035,         # ~35 g CO₂/km per passenger → 0.035 kg/km
    # Flights are complex (distance class, non-CO2 effects); keep as a simplified placeholder.
    "flight_kg_per_hr": 90.0,         # rough avg per flight hour (simplified), refine in docs
    "electricity_kg_per_kwh": 0.47,   # global average; region-specific intensities vary
    "meat_kg_per_kg": 27.0,           # illustrative diet intensity (red meat proxy)
}

# Regional overrides (extend as needed; keys must be UPPER CASE region codes)
REGIONAL_OVERRIDES: Dict[str, Dict[str, float]] = {
    # Electricity examples for demonstration; document and sync with sources
    "EU": {"electricity_kg_per_kwh": 0.25},  # lower grid intensity example
    "US": {"electricity_kg_per_kwh": 0.38},  # mid grid intensity example
    "IN": {"electricity_kg_per_kwh": 0.70},  # higher grid intensity example
}

# Stable order for categories when building explanations
CATEGORY_ORDER: List[str] = ["car", "bus", "train", "flight", "electricity", "meat"]


def normalize_region(region: Optional[str]) -> Optional[str]:
    """
    Normalize region code to UPPER CASE known keys.
    Returns None if region is empty or unrecognized to trigger global defaults.
    """
    if not region:
        return None
    r = str(region).strip().upper()
    return r if r in REGIONAL_OVERRIDES else None


@lru_cache(maxsize=32)
def _merged_factors_cached(norm_region: Optional[str]) -> Dict[str, float]:
    """
    Internal cached merger of GLOBAL_FACTORS with regional overrides (by normalized region).
    Returns a fresh dict so callers can't mutate the cache.
    """
    if norm_region and norm_region in REGIONAL_OVERRIDES:
        merged = dict(GLOBAL_FACTORS)
        merged.update(REGIONAL_OVERRIDES[norm_region])
        return merged
    return dict(GLOBAL_FACTORS)


def get_factors(region: Optional[str]) -> Dict[str, float]:
    """
    Merge GLOBAL_FACTORS with any regional overrides, returning a new dict.
    Unknown regions fall back to global factors.
    """
    return _merged_factors_cached(normalize_region(region))


def _safe(v: float) -> float:
    """
    Coerce to non-negative float; on invalid, NaN, or negative input, return 0.0.
    """
    try:
        if v is None:
            return 0.0
        f = float(v)
        if isnan(f) or f < 0:
            return 0.0
        return f
    except Exception:
        return 0.0


def compute_carbon(data: ConsumptionData, factors: Optional[Dict[str, float]] = None) -> FootprintBreakdown:
    """
    Compute category-wise emissions (kg CO₂) and total using region-aware factors.
    Rounds each category and total to 3 decimals for consistent UI and tests.
    """
    f = factors or get_factors(getattr(data, "region", None))

    car_emission = _safe(data.car_km) * f["car_kg_per_km"]             # kg = km × kg/km
    bus_emission = _safe(data.bus_km) * f["bus_kg_per_km"]
    train_emission = _safe(data.train_km) * f["train_kg_per_km"]
    flight_emission = _safe(data.flight_hrs) * f["flight_kg_per_hr"]   # kg = hr × kg/hr (simplified)
    elec_emission = _safe(data.electricity_kwh) * f["electricity_kg_per_kwh"]  # kg = kWh × kg/kWh
    meat_emission = _safe(data.meat_kg) * f["meat_kg_per_kg"]          # kg = kg × kg/kg

    total = car_emission + bus_emission + train_emission + flight_emission + elec_emission + meat_emission

    return FootprintBreakdown(
        car=round(car_emission, 3),
        bus=round(bus_emission, 3),
        train=round(train_emission, 3),
        flight=round(flight_emission, 3),
        electricity=round(elec_emission, 3),
        meat=round(meat_emission, 3),
        total=round(total, 3),
    )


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
    items: List[Dict[str, object]] = []

    def add(cat: str, raw_value: float, factor_key: str, unit_label: str, source_key: str):
        factor = f[factor_key]
        computed = getattr(b, cat)
        # Use unrounded raw_value × factor and show the rounded computed value for clarity
        formula = f"{_safe(raw_value)} × {factor} {unit_label} = {computed} kg"
        source = FACTOR_SOURCES[source_key]
        items.append({"category": cat, "formula": formula, "value": float(computed), "source": source})

    add("car", data.car_km, "car_kg_per_km", "kg/km", "transport")
    add("bus", data.bus_km, "bus_kg_per_km", "kg/km", "transport")
    add("train", data.train_km, "train_kg_per_km", "kg/km", "transport")
    add("flight", data.flight_hrs, "flight_kg_per_hr", "kg/hr", "transport")
    add("electricity", data.electricity_kwh, "electricity_kg_per_kwh", "kg/kWh", "electricity")
    add("meat", data.meat_kg, "meat_kg_per_kg", "kg/kg", "diet")

    # Keep order consistent for UI display
    items.sort(key=lambda d: CATEGORY_ORDER.index(d["category"]))  # type: ignore
    return items


def supported_regions() -> List[str]:
    """
    Return a list of available region codes for factor overrides.
    """
    return list(REGIONAL_OVERRIDES.keys())
