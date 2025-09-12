# main.py
from __future__ import annotations

import os
import uuid
from typing import Optional, List, Dict, Any

from fastapi import FastAPI, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware

from schemas import (
    ConsumptionData,
    CalculateResponse,
    RecommendationsResponse,
    RecommendationItem,
)
from utils import compute_carbon, get_factors
from model_utils import load_model, get_recommendations_with_model, get_recommendations_from_rules
from db import init_db, save_entry, get_history, clear_history

# Rate limiting (SlowAPI)
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.middleware import SlowAPIMiddleware
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

# Metrics (Prometheus)
from prometheus_fastapi_instrumentator import Instrumentator

# Optional tracing (OpenTelemetry); harmless if exporter not configured
try:
    from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor  # type: ignore
    _HAS_OTEL = True
except Exception:
    _HAS_OTEL = False

# Factor version (kept local to avoid cross-file coupling until schemas upgrade)
FACTOR_VERSION = "v1"

app = FastAPI(
    title="GreenBudget Backend",
    description="Privacy-first carbon footprint calculator with explainable recommendations.",
    version="0.3.0",
)

# CORS: open for hackathon/demo; restrict via env later
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add a simple Request-ID middleware for easier debugging
@app.middleware("http")
async def add_request_id(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
    response: Response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response

# Rate limit: safe default, route overrides below; exempt health/metrics implicitly
limiter = Limiter(key_func=get_remote_address, default_limits=["10/minute"])
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# Metrics: expose /metrics for Prometheus
Instrumentator().instrument(app).expose(app)

# Optional: OpenTelemetry auto-instrumentation
if _HAS_OTEL:
    try:
        FastAPIInstrumentor.instrument_app(app)
    except Exception:
        pass

# Initialize DB once on import
init_db()


# ---------- System endpoints ----------
@app.get("/healthz")
async def healthz():
    return {"status": "ok"}


@app.get("/readyz")
async def readyz():
    # If you later add external deps, check connectivity here
    return {"ready": True, "factor_version": FACTOR_VERSION}


@app.get("/")
async def root():
    return {"message": "GreenBudget Backend Running 🚀"}


# ---------- Core endpoints ----------
@app.post(
    "/calculate_footprint/",
    response_model=CalculateResponse,
    summary="Calculate footprint",
)
@limiter.limit("10/minute")
async def calculate_footprint(
    request: Request,
    payload: ConsumptionData,
    save: bool = Query(False, description="Set true to store the calculated entry"),
):
    """
    Calculates category-wise CO₂ emissions and total based on provided activity data.
    By default, does not persist data (privacy-first); set save=true to store an entry for trends.
    """
    # Use region-aware factors if provided by the client (utils handles overrides)
    breakdown = compute_carbon(payload)

    if save:
        try:
            entry = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
            entry["total"] = breakdown.total
            # save region (if provided) and current factor_version along with the entry
            entry["region"] = (payload.region or "GLOBAL") if hasattr(payload, "region") else "GLOBAL"
            entry["factor_version"] = FACTOR_VERSION
            save_entry(entry)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"DB save error: {e}")

    return {"breakdown": breakdown, "message": "calculated successfully"}


@app.get(
    "/recommendations/",
    response_model=RecommendationsResponse,
    summary="Get explainable recommendations",
)
@limiter.limit("10/minute")
async def recommendations(
    request: Request,
    car_km: float = Query(0, ge=0),
    bus_km: float = Query(0, ge=0),
    train_km: float = Query(0, ge=0),
    flight_hrs: float = Query(0, ge=0),
    electricity_kwh: float = Query(0, ge=0),
    meat_kg: float = Query(0, ge=0),
    region: Optional[str] = Query(None, description="Region code for emission factors, e.g., 'EU','US','IN'"),
):
    """
    Returns up to 3 recommendations based on largest contributors or optional model explainability.
    Uses the same factors as calculations for consistency and supports optional region overrides.
    """
    f = get_factors(region)
    breakdown = {
        "car": round(car_km * f["car_kg_per_km"], 3),
        "bus": round(bus_km * f["bus_kg_per_km"], 3),
        "train": round(train_km * f["train_kg_per_km"], 3),
        "flight": round(flight_hrs * f["flight_kg_per_hr"], 3),
        "electricity": round(electricity_kwh * f["electricity_kg_per_kwh"], 3),
        "meat": round(meat_kg * f["meat_kg_per_kg"], 3),
    }
    breakdown["total"] = round(sum(breakdown.values()), 3)

    try:
        if MODEL := load_model():
            recs = get_recommendations_with_model(breakdown, MODEL)
        else:
            recs = get_recommendations_from_rules(breakdown)
    except Exception:
        recs = get_recommendations_from_rules(breakdown)

    # Defensive: flatten if any handler returned nested lists
    flat: List[Dict[str, Any]] = []
    for item in recs:
        if isinstance(item, list):
            flat.extend(item)
        else:
            flat.append(item)
    items = [RecommendationItem(**r) for r in flat[:3]]
    return {"recommendations": items}


@app.get("/history/")
<<<<<<< Updated upstream
@limiter.limit("20/minute")
async def history(request: Request, limit: int = Query(20, ge=1, le=200)):
    """Returns recent saved entries if 'save=true' was used in calculations."""
=======
async def history(user_id: str = Query(..., description="User ID to filter history"), limit: int = Query(20, ge=1, le=200)):
    """Returns recent saved entries for a specific user if 'save=true' was used in calculations."""
>>>>>>> Stashed changes
    try:
        return {"history": get_history(limit, user_id)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DB read error: {e}")


@app.post("/clear_history/")
@limiter.limit("10/minute")
async def reset_history(request: Request):
    """Deletes all saved entries (irreversible)."""
    try:
        clear_history()
        return {"message": "history cleared"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DB clear error: {e}")


# Optional: allow gunicorn/uvicorn workers to run startup tasks later if needed
# @app.on_event("startup")
# async def on_startup():
#     pass
