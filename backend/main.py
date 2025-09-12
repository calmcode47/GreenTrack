# main.py
# Python 3.13+. FastAPI app with lifespan-managed resources, CORS, JSON + SSE endpoints.

from __future__ import annotations

import os
import asyncio
import json
from contextlib import asynccontextmanager
from typing import AsyncIterator, Optional, Dict, Any, List, Union

from fastapi import (
    FastAPI, 
    HTTPException, 
    Query, 
    Request, 
    Response, 
    Depends, 
    status, 
    Body, 
    Form,
    WebSocket,
    WebSocketDisconnect
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse, ORJSONResponse
from fastapi.security import OAuth2PasswordRequestForm as OAuth2Form
from pydantic import BaseModel, Field, ValidationError
from pydantic_settings import BaseSettings
from sqlalchemy import text, select
from sqlalchemy.ext.asyncio import AsyncSession

# Local modules
from db import get_session, init_db, close_db, ping_db
from ai_client import AIClient, AIClientConfig, Provider

# ----------------------------
# Settings
# ----------------------------

class Settings(BaseSettings):
    app_name: str = "backend-service"
    frontend_origin: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")

    # AI defaults
    ai_provider: Provider = Provider(os.getenv("AI_PROVIDER", "openai"))
    ai_model: Optional[str] = os.getenv("AI_MODEL") or None

    # Server
    host: str = os.getenv("HOST", "0.0.0.0")
    port: int = int(os.getenv("PORT", "8001"))
    debug: bool = os.getenv("DEBUG", "0") == "1"

    # Auth
    jwt_secret_key: str = os.getenv("JWT_SECRET_KEY", "your-secret-key")
    jwt_algorithm: str = os.getenv("JWT_ALGORITHM", "HS256")
    access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))

settings = Settings()

# ----------------------------
# Lifespan: startup/shutdown
# ----------------------------

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    # Startup
    await init_db()
    
    # Initialize AI client
    app.state.ai_client = AIClient(
        AIClientConfig(
            provider=settings.ai_provider,
            model=settings.ai_model,
            api_key=os.getenv("AI_API_KEY"),
        )
    )
    
    yield  # App runs here
    
    # Shutdown
    await close_db()

app = FastAPI(
    title="GreenBudget Backend",
    description="Privacy-first carbon footprint calculator with explainable recommendations.",
    version="0.4.0",
    lifespan=lifespan,
    default_response_class=ORJSONResponse,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)

# Rate limiting (temporarily disabled)
# from fastapi_limiter import FastAPILimiter
# from fastapi_limiter.depends import RateLimiter
# 
# limiter = FastAPILimiter(key_func=lambda: "global")

# ----------------------------
# Models
# ----------------------------

class AIRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    system: Optional[str] = None
    temperature: float = Field(0.2, ge=0.0, le=2.0)
    extra: Optional[Dict[str, Any]] = None

class AIResponse(BaseModel):
    text: str

class ChartDataset(BaseModel):
    label: str
    data: List[float]

class ChartData(BaseModel):
    labels: List[str]
    datasets: List[ChartDataset]

class ConsumptionData(BaseModel):
    electricity: float
    gas: float
    oil: float
    car_mileage: float
    short_flights: int
    long_flights: int
    recycle_paper: bool
    recycle_metal: bool

class CalculateResponse(BaseModel):
    footprint: float
    savings: float
    recommendations: List[str]

# ----------------------------
# Routes
# ----------------------------

@app.get("/healthz")
async def healthz():
    """Health check endpoint for load balancers and uptime monitors."""
    return {"status": "ok"}

@app.get("/readyz")
async def readyz():
    """Readiness check for k8s."""
    return {"status": "ready"}

@app.get("/")
async def root():
    """Root endpoint with basic API info."""
    return {"app": settings.app_name, "version": "0.4.0"}

# ---------- Auth endpoints ----------

@app.post("/signup", status_code=status.HTTP_201_CREATED)
# @limiter.limit("10/minute")
async def signup(
    request: Request,
    username: str = Body(..., embed=True),
    password: str = Body(..., embed=True)
):
    """
    Sign up a new user with username and password
    """
    # Implementation will be added here
    return {"message": "User created successfully"}

# ---------- Main API endpoints ----------

@app.post("/calculate", response_model=CalculateResponse)
# @limiter.limit("60/hour")
async def calculate_footprint(
    payload: ConsumptionData,
    request: Request,
    save: bool = Query(False, description="Set true to store the calculated entry"),
):
    """
    Calculate carbon footprint based on consumption data.
    """
    # Simple calculation for now
    footprint = (
        payload.electricity * 0.5 +
        payload.gas * 2.0 +
        payload.oil * 3.0 +
        payload.car_mileage * 0.4 +
        payload.short_flights * 0.3 +
        payload.long_flights * 1.0
    )
    
    # Apply some basic savings
    savings = 0
    if payload.recycle_paper:
        savings += 0.1
    if payload.recycle_metal:
        savings += 0.15
        
    # Generate some basic recommendations
    recommendations = []
    if payload.electricity > 1000:
        recommendations.append("Consider switching to energy-efficient appliances")
    if payload.car_mileage > 10000:
        recommendations.append("Consider carpooling or using public transportation")
    
    return {
        "footprint": max(0, footprint - savings),
        "savings": savings,
        "recommendations": recommendations
    }

# ----------------------------
# Entrypoint (dev)
# ----------------------------

if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
        log_level="debug" if settings.debug else "info",
    )
