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
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.security import OAuth2PasswordRequestForm as OAuth2Form
from pydantic import BaseModel, Field, ValidationError, EmailStr
from pydantic_settings import BaseSettings
from sqlalchemy import text, select
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta

# Import authentication module
from auth import (
    Token, 
    User, 
    UserInDB, 
    get_current_active_user, 
    create_access_token, 
    authenticate_user, 
    get_password_hash,
    fake_users_db,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

# Local modules
from db import get_session, init_db, close_db, ping_db
from ai_client import AIClient, AIClientConfig, Provider

# ----------------------------
# Settings
# ----------------------------

class Settings(BaseSettings):
    app_name: str = "backend-service"
    frontend_origin: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")
    secret_key: str = os.getenv("SECRET_KEY", "your-secret-key-here")
    access_token_expire_minutes: int = 30

    # AI defaults
    ai_provider: Provider = Provider(os.getenv("AI_PROVIDER", "openai"))
    ai_model: Optional[str] = os.getenv("AI_MODEL") or None

    # Server
    host: str = os.getenv("HOST", "0.0.0.0")
    port: int = int(os.getenv("PORT", "8000"))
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
    default_response_class=JSONResponse,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS middleware - Enhanced for Windows compatibility
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3002",
        # Windows-specific origins
        "http://0.0.0.0:8000",
        "http://0.0.0.0:3000",
        "http://[::1]:8000",  # IPv6 localhost
        "http://[::1]:3000",  # IPv6 localhost
        # Development origins
        "http://localhost:8000/",  # With trailing slash
        "http://127.0.0.1:8000/",  # With trailing slash
        "http://localhost:3000/",  # With trailing slash
        "http://127.0.0.1:3000/",  # With trailing slash
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD", "PATCH"],
    allow_headers=[
        "*",
        "Content-Type",
        "Authorization",
        "Accept",
        "Origin",
        "User-Agent",
        "DNT",
        "Cache-Control",
        "X-Mx-ReqToken",
        "Keep-Alive",
        "X-Requested-With",
        "If-Modified-Since",
    ],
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

class UserCreate(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = None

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

@app.get("/ping")
async def ping():
    """Simple ping endpoint for connectivity testing."""
    return {"message": "pong", "timestamp": "2025-01-01T00:00:00Z"}

@app.get("/debug/network")
async def debug_network(request: Request):
    """Network debugging information for Windows connectivity issues."""
    return {
        "client_host": request.client.host if request.client else "unknown",
        "client_port": request.client.port if request.client else "unknown",
        "headers": dict(request.headers),
        "method": request.method,
        "url": str(request.url),
        "server_info": {
            "host": settings.host,
            "port": settings.port,
            "debug": settings.debug
        },
        "cors_origins": [
            "http://localhost:8000",
            "http://127.0.0.1:8000",
            "http://0.0.0.0:8000",
            "http://[::1]:8000"
        ]
    }

# ---------- Auth endpoints ----------

class TokenResponse(BaseModel):
    access_token: str
    token_type: str

@app.post("/token", response_model=TokenResponse)
async def login_for_access_token(form_data: OAuth2Form = Depends()):
    user = authenticate_user(fake_users_db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

class UserSignup(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = None
    organization_name: Optional[str] = None

class FootprintData(BaseModel):
    car_km: float = 0
    bus_km: float = 0
    train_km: float = 0
    flight_hrs: float = 0
    electricity_kwh: float = 0
    meat_kg: float = 0
    user_id: str

class FootprintResponse(BaseModel):
    total_footprint: float
    breakdown: Dict[str, float]
    user_id: str

class HistoryEntry(BaseModel):
    timestamp: str
    total_footprint: float
    breakdown: Dict[str, float]

class HistoryResponse(BaseModel):
    history: List[HistoryEntry]

@app.post("/signup", response_model=User)
async def signup(user_data: UserSignup):
    username = user_data.email
    password = user_data.password
    full_name = user_data.full_name
    
    if username in fake_users_db:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    hashed_password = get_password_hash(password)
    fake_users_db[username] = {
        "username": username,
        "email": username,
        "hashed_password": hashed_password,
        "full_name": full_name,
        "disabled": False,
    }
    
    return User(
        username=username,
        email=username,
        full_name=full_name,
        disabled=False
    )

@app.get("/users/me/", response_model=User)
async def read_users_me(current_user: User = Depends(get_current_active_user)):
    return current_user

# ---------- Main API endpoints ----------

@app.post("/calculate", response_model=CalculateResponse)
async def calculate_footprint(
    payload: ConsumptionData,
    request: Request,
    current_user: User = Depends(get_current_active_user),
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

# Store for user history (in-memory for demo)
user_history: Dict[str, List[Dict]] = {}

@app.post("/calculate_footprint/", response_model=FootprintResponse)
async def calculate_footprint_endpoint(
    payload: FootprintData,
    save: bool = Query(False, description="Set true to store the calculated entry"),
):
    """Calculate carbon footprint based on transportation and consumption data."""
    
    # Carbon footprint calculations (kg CO2)
    car_footprint = payload.car_km * 0.21  # kg CO2 per km
    bus_footprint = payload.bus_km * 0.089  # kg CO2 per km
    train_footprint = payload.train_km * 0.041  # kg CO2 per km
    flight_footprint = payload.flight_hrs * 90  # kg CO2 per hour
    electricity_footprint = payload.electricity_kwh * 0.5  # kg CO2 per kWh
    meat_footprint = payload.meat_kg * 27  # kg CO2 per kg of meat
    
    breakdown = {
        "car": car_footprint,
        "bus": bus_footprint,
        "train": train_footprint,
        "flight": flight_footprint,
        "electricity": electricity_footprint,
        "meat": meat_footprint,
    }
    
    total_footprint = sum(breakdown.values())
    
    # Save to history if requested
    if save and payload.user_id:
        if payload.user_id not in user_history:
            user_history[payload.user_id] = []
        
        from datetime import datetime
        entry = {
            "timestamp": datetime.now().isoformat(),
            "total_footprint": total_footprint,
            "breakdown": breakdown
        }
        user_history[payload.user_id].append(entry)
    
    return FootprintResponse(
        total_footprint=total_footprint,
        breakdown=breakdown,
        user_id=payload.user_id
    )

@app.get("/recommendations/")
async def get_recommendations(
    car_km: float = Query(0),
    bus_km: float = Query(0),
    train_km: float = Query(0),
    flight_hrs: float = Query(0),
    electricity_kwh: float = Query(0),
    meat_kg: float = Query(0),
):
    """Get AI-powered recommendations based on consumption data."""
    
    recommendations = []
    
    if car_km > 100:
        recommendations.append("Consider carpooling or using public transport to reduce car usage")
    if flight_hrs > 10:
        recommendations.append("Try to combine trips or consider video conferencing for business meetings")
    if electricity_kwh > 300:
        recommendations.append("Switch to LED bulbs and energy-efficient appliances")
    if meat_kg > 5:
        recommendations.append("Try incorporating more plant-based meals into your diet")
    if bus_km < 50 and car_km > 200:
        recommendations.append("Public transportation can significantly reduce your carbon footprint")
    if train_km < 100 and (car_km > 500 or flight_hrs > 5):
        recommendations.append("Consider train travel for medium-distance trips instead of flying or driving")
    
    if not recommendations:
        recommendations.append("Great job! Your carbon footprint is relatively low. Keep up the good work!")
    
    return {"recommendations": recommendations}

@app.get("/history/", response_model=HistoryResponse)
async def get_user_history(
    user_id: str = Query(..., description="User ID to fetch history for"),
    limit: int = Query(10, description="Number of entries to return"),
):
    """Get user's carbon footprint history."""
    
    if user_id not in user_history:
        return HistoryResponse(history=[])
    
    # Get the most recent entries
    entries = user_history[user_id][-limit:]
    
    history_entries = [
        HistoryEntry(
            timestamp=entry["timestamp"],
            total_footprint=entry["total_footprint"],
            breakdown=entry["breakdown"]
        )
        for entry in entries
    ]
    
    return HistoryResponse(history=history_entries)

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
