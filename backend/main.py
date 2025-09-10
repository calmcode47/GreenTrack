# main.py
from typing import Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from schemas import ConsumptionData, CalculateResponse, RecommendationsResponse, RecommendationItem
from utils import compute_carbon
from model_utils import load_model, get_recommendations_with_model, get_recommendations_from_rules
from db import init_db, save_entry, get_history, clear_history

app = FastAPI(
    title="GreenBudget Backend",
    description="Privacy-first carbon footprint calculator with explainable recommendations.",
    version="0.2.0",
)

# CORS: during hackathon, allow local dev UIs
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for demo; restrict in production
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize DB once
init_db()

# Optional ML model
MODEL = load_model()

@app.get("/")
async def root():
    return {"message": "GreenBudget Backend Running 🚀"}

@app.post(
    "/calculate_footprint/",
    response_model=CalculateResponse,
    summary="Calculate footprint",
)
async def calculate_footprint(
    payload: ConsumptionData,
    save: bool = Query(False, description="Set true to store the calculated entry"),
):
    """
    Calculates category-wise CO₂ emissions and total based on provided activity data.
    By default, does not persist data (privacy-first); set save=true to store an entry for trends.
    """
    breakdown = compute_carbon(payload)
    if save:
        try:
            entry = payload.dict()
            entry["total"] = breakdown.total
            save_entry(entry)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"DB save error: {e}")
    return {"breakdown": breakdown, "message": "calculated successfully"}

@app.get(
    "/recommendations/",
    response_model=RecommendationsResponse,
    summary="Get explainable recommendations",
)
async def recommendations(
    car_km: float = 0,
    bus_km: float = 0,
    train_km: float = 0,
    flight_hrs: float = 0,
    electricity_kwh: float = 0,
    meat_kg: float = 0,
):
    """
    Returns up to 3 recommendations based on the largest contributors or model explainability.
    Inputs are raw usage values and converted internally to category emissions for simple reasoning.
    """
    breakdown = {
        "car": round(car_km * 0.17, 3),
        "bus": round(bus_km * 0.105, 3),
        "train": round(train_km * 0.035, 3),
        "flight": round(flight_hrs * 90.0, 3),
        "electricity": round(electricity_kwh * 0.47, 3),
        "meat": round(meat_kg * 27.0, 3),
    }
    breakdown["total"] = round(sum(breakdown.values()), 3)

    if MODEL:
        recs = get_recommendations_with_model(breakdown, MODEL)
    else:
        recs = get_recommendations_from_rules(breakdown)

    items = [RecommendationItem(**r) for r in recs]
    return {"recommendations": items}

@app.get("/history/")
async def history(limit: int = Query(20, ge=1, le=200)):
    """Returns recent saved entries if 'save=true' was used in calculations."""
    try:
        return {"history": get_history(limit)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DB read error: {e}")

@app.post("/clear_history/")
async def reset_history():
    """Deletes all saved entries (irreversible)."""
    try:
        clear_history()
        return {"message": "history cleared"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DB clear error: {e}")
