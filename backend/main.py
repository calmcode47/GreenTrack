# main.py
from __future__ import annotations

import os
import uuid
import json
import asyncio
from typing import Optional, List, Dict, Any

<<<<<<< Updated upstream
from fastapi import FastAPI, HTTPException, Query, Request, Response, Depends, status
=======
from fastapi import FastAPI, HTTPException, Query, Request, Response, Body
>>>>>>> Stashed changes
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import ORJSONResponse, StreamingResponse

from schemas import (
    ConsumptionData,
    CalculateResponse,
    RecommendationsResponse,
    RecommendationItem,
)
from utils import compute_carbon, get_factors
from model_utils import load_model, get_recommendations_with_model, get_recommendations_from_rules
from db import init_db, save_entry, get_history, clear_history, create_user, get_user_by_username

# Rate limiting (SlowAPI)
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.middleware import SlowAPIMiddleware
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

# Metrics (Prometheus)
from prometheus_fastapi_instrumentator import Instrumentator

# Auth helpers (separate module recommended)
# security.py must define: get_current_user, create_access_token, hash_password, verify_password
from security import get_current_user, create_access_token, hash_password, verify_password  # type: ignore

# OAuth2 password form
from fastapi.security import OAuth2PasswordRequestForm

# Optional tracing (OpenTelemetry); harmless if exporter not configured
try:
    from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor  # type: ignore
    _HAS_OTEL = True
except Exception:
    _HAS_OTEL = False

# Optional async AI client for ingestion (configured via AI_INGEST_URL)
# ai_client.py must define: AIClient with extract_consumption()
try:
    from ai_client import AIClient  # type: ignore
    _HAS_AI_CLIENT = True
except Exception:
    _HAS_AI_CLIENT = False


# Factor version (kept local to avoid cross-file coupling until schemas upgrade)
FACTOR_VERSION = os.getenv("FACTOR_VERSION", "v1")


app = FastAPI(
    title="GreenBudget Backend",
    description="Privacy-first carbon footprint calculator with explainable recommendations.",
    version="0.4.0",
    default_response_class=ORJSONResponse,  # faster JSON serialization for non-streaming routes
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


# ---------- Auth endpoints ----------
class SignupRequest(ConsumptionData.__config__.json_schema_extra.__class__):  # dummy to satisfy type checkers
    pass

@app.post("/signup", status_code=status.HTTP_201_CREATED)
@limiter.limit("10/minute")
async def signup(payload: Dict[str, str]):
    """
    Create a user account (username unique). Password is hashed before storing.
    """
    username = (payload.get("username") or "").strip()
    password = payload.get("password") or ""
    if not username or not password:
        raise HTTPException(status_code=400, detail="username and password are required")
    if get_user_by_username(username):
        raise HTTPException(status_code=400, detail="Username already exists")
    ph = hash_password(password)
    try:
        create_user(username, ph)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DB error: {e}")
    return {"message": "user created"}


@app.post("/login")
@limiter.limit("10/minute")
async def login(form: OAuth2PasswordRequestForm = Depends()):
    """
    OAuth2 Password flow: returns an access token for Authorization: Bearer <token>.
    """
    user = get_user_by_username(form.username)
    if not user or not verify_password(form.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    token = create_access_token({"sub": user["username"]})
    return {"access_token": token, "token_type": "bearer"}


# ---------- Core endpoints ----------
@app.post(
    "/calculate_footprint/",
    response_model=CalculateResponse,
    summary="Calculate footprint",
)
@limiter.limit("10/minute")
async def calculate_footprint(
    payload: ConsumptionData,
    request: Request,
    save: bool = Query(False, description="Set true to store the calculated entry"),
    current_user: dict = Depends(get_current_user),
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

    # Minimal, backward-compatible response (schema allows optional extras)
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
    current_user: dict = Depends(get_current_user),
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
@limiter.limit("20/minute")
async def history(request: Request, limit: int = Query(20, ge=1, le=200), current_user: dict = Depends(get_current_user)):
    """Returns recent saved entries if 'save=true' was used in calculations."""
    try:
        return {"history": get_history(limit)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DB read error: {e}")


@app.post("/clear_history/")
@limiter.limit("10/minute")
async def reset_history(request: Request, current_user: dict = Depends(get_current_user)):
    """Deletes all saved entries (irreversible)."""
    try:
        clear_history()
        return {"message": "history cleared"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DB clear error: {e}")


# ---------- AI ingestion (batch) ----------
@app.post("/ai/ingest", response_model=CalculateResponse, summary="Ingest unstructured text via AI")
@limiter.limit("10/minute")
async def ai_ingest(
    request: Request,
    payload: Dict[str, Any],
    region: Optional[str] = Query(None),
    save: bool = Query(False),
    current_user: dict = Depends(get_current_user),
):
    """
    Calls the configured AI ingestion endpoint to extract structured ConsumptionData,
    validates it, computes the breakdown, and optionally saves the entry.
    """
    if not _HAS_AI_CLIENT:
        raise HTTPException(status_code=503, detail="AI client not configured (AI_INGEST_URL missing)")

    text = (payload.get("text") or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="text is required")

    try:
        async with AIClient() as client:
            cd = await client.extract_consumption(text, region=region or None, unit_period="weekly")
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI ingestion failed: {e}")

    breakdown = compute_carbon(cd)

    if save:
        try:
            entry = cd.model_dump()
            entry["total"] = breakdown.total
            entry["region"] = entry.get("region") or "GLOBAL"
            entry["factor_version"] = FACTOR_VERSION
            save_entry(entry)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"DB save error: {e}")

    return {"breakdown": breakdown, "message": "calculated successfully"}


# ---------- AI streaming (SSE) ----------
@app.get("/stream/ai", summary="Stream AI-derived updates (SSE)")
@limiter.limit("10/minute")
async def stream_ai(
    request: Request,
    query: str = Query("weekly footprint from my calendar"),
    region: Optional[str] = Query(None),
    period_sec: float = Query(1.0, ge=0.25, le=10.0),
    save: bool = Query(False),
    current_user: dict = Depends(get_current_user),
):
    """
    Streams periodic AI-derived breakdowns as SSE frames formatted as:
      data: {"tick": i, "inputs": {...}, "breakdown": {...}}
    """
    if not _HAS_AI_CLIENT:
        raise HTTPException(status_code=503, detail="AI client not configured (AI_INGEST_URL missing)")

    async def gen():
        i = 0
        # Use a single client with connection pooling
        async with AIClient() as client:
            while True:
                # Allow client disconnect
                if await request.is_disconnected():
                    break
                try:
                    cd = await client.extract_consumption(query, region=region or None, unit_period="weekly")
                    breakdown = compute_carbon(cd)
                    event = {
                        "tick": i,
                        "inputs": cd.model_dump(),
                        "breakdown": breakdown.model_dump(),
                    }
                    if save:
                        try:
                            entry = cd.model_dump()
                            entry["total"] = breakdown.total
                            entry["region"] = entry.get("region") or "GLOBAL"
                            entry["factor_version"] = FACTOR_VERSION
                            save_entry(entry)
                        except Exception:
                            # Non-fatal during streaming
                            pass
                    yield f"data: {json.dumps(event)}\n\n"
                except Exception as e:
                    # Emit an error event and break or continue
                    err = {"tick": i, "error": str(e)}
                    yield f"data: {json.dumps(err)}\n\n"

                await asyncio.sleep(period_sec)
                i += 1

    return StreamingResponse(gen(), media_type="text/event-stream")


# Optional: allow gunicorn/uvicorn workers to run startup tasks later if needed
# @app.on_event("startup")
# async def on_startup():
#     pass
