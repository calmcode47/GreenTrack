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
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3002",
    ],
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
