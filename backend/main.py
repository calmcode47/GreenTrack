# main.py
# Python 3.13+. FastAPI app with lifespan-managed resources, CORS, JSON + SSE endpoints.

from __future__ import annotations

import os
import asyncio
import uuid
import logging
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any, List, Union, AsyncIterator
from contextlib import asynccontextmanager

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
    WebSocketDisconnect,
    Path
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.security import OAuth2PasswordRequestForm as OAuth2Form
from pydantic import BaseModel, Field, ValidationError, EmailStr
from pydantic_settings import BaseSettings
from sqlalchemy import text, select
from sqlalchemy.ext.asyncio import AsyncSession

# Import authentication module - using fixed version with proper HTTP semantics
from auth_fixed import (
    Token, 
    User, 
    UserInDB, 
    get_current_active_user, 
    create_access_token, 
    authenticate_user, 
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from hashing import get_password_hash

# Configure logging
logger = logging.getLogger(__name__)

# Import error handlers
from error_handlers import (
    auth_exception_handler,
    jwt_exception_handler,
    database_exception_handler,
    validation_exception_handler,
    general_exception_handler
)

# Import tracing configuration
from tracing_config import setup_tracing, trace_request_context

# Local modules
from db import get_session, init_db, close_db, ping_db, Base, engine
from ai_client import AIClient, AIClientConfig, Provider
from database_service import DatabaseService, init_sample_data
from models import User as DBUser, CarbonFootprint, Achievement, Challenge, CommunityPost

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
    await init_db(create=True)  # Create tables if they don't exist
    
    # Initialize sample data
    from db import session_scope
    async with session_scope() as session:
        from database_service import init_sample_data as db_init_sample_data
        await db_init_sample_data(session)
    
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
    title="GreenTrack Backend",
    description="Privacy-first carbon footprint calculator with explainable recommendations.",
    version="0.4.0",
    lifespan=lifespan,
    default_response_class=JSONResponse,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Add production-grade error handlers
from fastapi.exceptions import RequestValidationError
from jose import JWTError
from sqlalchemy.exc import SQLAlchemyError

app.add_exception_handler(HTTPException, auth_exception_handler)
app.add_exception_handler(JWTError, jwt_exception_handler)
app.add_exception_handler(SQLAlchemyError, database_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)

# Setup distributed tracing
setup_tracing(app, engine)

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
# Models - Frontend Compatible
# ----------------------------

# Base API Response wrapper
class ApiResponse(BaseModel):
    data: Any
    status: int = 200
    message: str = "Success"
    success: bool = True

class PaginatedResponse(BaseModel):
    data: List[Any]
    total: int
    page: int
    limit: int
    hasNext: bool
    hasPrev: bool

# User Models
class UserSettings(BaseModel):
    notifications: bool = True
    darkMode: bool = False
    language: str = "en"
    units: str = "metric"  # metric or imperial
    privacy: str = "public"  # public, private, friends

class Achievement(BaseModel):
    id: str
    title: str
    description: str
    icon: str
    category: str
    points: int
    rarity: str = "common"  # common, rare, epic, legendary
    unlockedAt: Optional[str] = None
    progress: Optional[Dict[str, Any]] = None

class UserProfile(BaseModel):
    id: str
    name: str
    email: str
    avatar: Optional[str] = None
    settings: UserSettings
    achievements: List[Achievement] = []
    totalPoints: int = 0
    level: str = "Beginner"
    joinedAt: str
    lastActive: str

class UserCreate(BaseModel):
    full_name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

# Carbon Footprint Models
class CarbonFootprintData(BaseModel):
    id: str
    userId: str
    date: str
    categories: Dict[str, float]
    total: float
    recommendations: List[str] = []
    comparisonData: Optional[Dict[str, float]] = None

class FootprintSubmission(BaseModel):
    categories: Dict[str, float]
    date: Optional[str] = None

# Gamification Models
class Challenge(BaseModel):
    id: str
    title: str
    description: str
    category: str
    difficulty: str = "easy"  # easy, medium, hard
    points: int
    duration: int  # in days
    participants: int = 0
    startDate: str
    endDate: str
    requirements: List[str] = []
    rewards: List[str] = []
    status: str = "active"  # active, completed, expired

class LeaderboardEntry(BaseModel):
    rank: int
    userId: str
    userName: str
    userAvatar: str = ""
    points: int
    level: str
    achievements: int
    location: str = ""
    streak: int = 0

# Community Models
class CommunityPost(BaseModel):
    id: str
    userId: str
    userName: str
    userAvatar: str = ""
    content: str
    images: List[str] = []
    type: str = "tip"  # tip, achievement, question, celebration
    likes: int = 0
    comments: int = 0
    shares: int = 0
    createdAt: str
    tags: List[str] = []
    location: Optional[str] = None

class PostCreate(BaseModel):
    content: str
    type: str = "tip"
    images: List[str] = []
    tags: List[str] = []
    location: Optional[str] = None

class CommentCreate(BaseModel):
    content: str

# Legacy Models (keeping for backward compatibility)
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
async def login_for_access_token(form_data: OAuth2Form = Depends(), session = Depends(get_session)):
    user = await authenticate_user(form_data.username, form_data.password, session)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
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
async def signup(user_data: UserSignup, session: AsyncSession = Depends(get_session)):
    db_service = DatabaseService(session)
    
    # Check if user exists
    existing_user = await db_service.get_user_by_email(user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user in database
    user = await db_service.create_user(
        email=user_data.email,
        password=user_data.password,
        full_name=user_data.full_name
    )
    
    return User(
        username=user.email,
        email=user.email,
        full_name=user.full_name,
        disabled=not user.is_active
    )

@app.get("/users/me/", response_model=User)
async def read_users_me(current_user: User = Depends(get_current_active_user)):
    return User.model_validate(current_user)

@app.get("/api/auth/me")
async def api_auth_me(current_user: User = Depends(get_current_active_user)):
    """
    PRODUCTION SOLUTION: Alias to working endpoint with proper response format
    This ensures the frontend gets the expected response structure
    """
    # Use the working /users/me/ endpoint internally
    validated_user = User.model_validate(current_user)
    
    # Convert to expected API format with safe field access
    return {
        "data": {
            "user": {
                "id": getattr(validated_user, 'username', 'unknown'),
                "name": getattr(validated_user, 'full_name', None) or getattr(validated_user, 'username', 'User'),
                "email": getattr(validated_user, 'email', 'unknown'),
                "username": getattr(validated_user, 'username', 'unknown'),
                "full_name": getattr(validated_user, 'full_name', None),
                "disabled": getattr(validated_user, 'disabled', False)
            }
        },
        "status": 200,
        "message": "Profile retrieved successfully",
        "success": True
    }

@app.get("/api/auth/me/v2")
async def api_auth_me_v2(current_user: User = Depends(get_current_active_user)):
    """
    PRODUCTION ALTERNATIVE: Working endpoint with expected response format
    """
    # Use the exact same pattern as /users/me/ but with API response wrapper
    user_data = {
        "username": current_user.username,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "disabled": current_user.disabled
    }
    
    return {
        "data": {
            "user": {
                "id": user_data["username"],
                "name": user_data["full_name"] or user_data["username"],
                "email": user_data["email"],
                "username": user_data["username"],
                "full_name": user_data["full_name"],
                "disabled": user_data["disabled"]
            }
        },
        "status": 200,
        "message": "Profile retrieved successfully",
        "success": True
    }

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
# Frontend Compatible API Endpoints
# ----------------------------

# In-memory storage for demo (replace with database in production)
users_db: Dict[str, UserProfile] = {}
footprints_db: Dict[str, List[CarbonFootprintData]] = {}
achievements_db: List[Achievement] = []
challenges_db: List[Challenge] = []
posts_db: List[CommunityPost] = []
leaderboard_db: List[LeaderboardEntry] = []

# Initialize sample data
def init_sample_data():
    """Initialize sample data for demo purposes"""
    global achievements_db, challenges_db, posts_db, leaderboard_db
    
    # Sample achievements
    achievements_db = [
        Achievement(
            id="ach_1",
            title="First Steps",
            description="Complete your first carbon footprint calculation",
            icon="🌱",
            category="Getting Started",
            points=10,
            rarity="common"
        ),
        Achievement(
            id="ach_2", 
            title="Eco Warrior",
            description="Reduce your carbon footprint by 20%",
            icon="⚔️",
            category="Reduction",
            points=50,
            rarity="rare"
        ),
        Achievement(
            id="ach_3",
            title="Green Streak",
            description="Log your footprint for 7 consecutive days",
            icon="🔥",
            category="Consistency",
            points=25,
            rarity="common"
        )
    ]
    
    # Sample challenges
    challenges_db = [
        Challenge(
            id="ch_1",
            title="Car-Free Week",
            description="Avoid using personal vehicles for one week",
            category="Transportation",
            difficulty="medium",
            points=100,
            duration=7,
            participants=1250,
            startDate=datetime.now().isoformat(),
            endDate=(datetime.now() + timedelta(days=7)).isoformat(),
            requirements=["No personal car usage", "Use public transport or bike"],
            rewards=["Eco Warrior badge", "100 points"],
            status="active"
        ),
        Challenge(
            id="ch_2",
            title="Plant-Based Month",
            description="Eat only plant-based meals for 30 days",
            category="Food",
            difficulty="hard",
            points=300,
            duration=30,
            participants=850,
            startDate=datetime.now().isoformat(),
            endDate=(datetime.now() + timedelta(days=30)).isoformat(),
            requirements=["No meat or dairy", "Track all meals"],
            rewards=["Plant Hero badge", "300 points", "Special recognition"],
            status="active"
        )
    ]
    
    # Sample community posts
    posts_db = [
        CommunityPost(
            id="post_1",
            userId="user_1",
            userName="Sarah Green",
            userAvatar="👩‍🌾",
            content="Just completed my first week of cycling to work! Saved 15kg of CO2 and feeling great! 🚴‍♀️",
            type="achievement",
            likes=24,
            comments=8,
            shares=3,
            createdAt=datetime.now().isoformat(),
            tags=["cycling", "transportation", "achievement"],
            location="San Francisco, CA"
        ),
        CommunityPost(
            id="post_2",
            userId="user_2",
            userName="Mike Eco",
            userAvatar="👨‍💻",
            content="Pro tip: Switching to LED bulbs reduced my electricity usage by 30%! Small changes, big impact! 💡",
            type="tip",
            likes=45,
            comments=12,
            shares=18,
            createdAt=(datetime.now() - timedelta(hours=2)).isoformat(),
            tags=["energy", "tips", "LED"],
            location="New York, NY"
        )
    ]
    
    # Sample leaderboard
    leaderboard_db = [
        LeaderboardEntry(
            rank=1,
            userId="user_1",
            userName="EcoChampion",
            userAvatar="🏆",
            points=2450,
            level="Expert",
            achievements=15,
            location="California",
            streak=45
        ),
        LeaderboardEntry(
            rank=2,
            userId="user_2", 
            userName="GreenGuru",
            userAvatar="🌿",
            points=2100,
            level="Advanced",
            achievements=12,
            location="New York",
            streak=32
        ),
        LeaderboardEntry(
            rank=3,
            userId="user_3",
            userName="ClimateHero",
            userAvatar="🌍",
            points=1850,
            level="Advanced",
            achievements=10,
            location="Texas",
            streak=28
        )
    ]

# Initialize sample data on startup
init_sample_data()

# Health check endpoint (frontend compatible)
@app.get("/api/health")
async def api_health():
    """Health check endpoint for frontend"""
    return {"status": "ok", "timestamp": datetime.now().isoformat()}

# ---------- Authentication API ----------

@app.post("/api/auth/login")
async def api_login(login_data: UserLogin, session: AsyncSession = Depends(get_session)):
    """Frontend compatible login endpoint"""
    db_service = DatabaseService(session)
    
    # Authenticate user with database
    user = await db_service.authenticate_user(login_data.email, login_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    # Get user achievements
    user_achievements = await db_service.get_user_achievements(user.id)
    achievements = []
    for ua in user_achievements:
        if ua.is_completed:
            achievements.append(Achievement(
                id=ua.achievement.id,
                title=ua.achievement.title,
                description=ua.achievement.description,
                icon=ua.achievement.icon,
                category=ua.achievement.category,
                points=ua.achievement.points,
                rarity=ua.achievement.rarity,
                unlockedAt=ua.unlocked_at.isoformat() if ua.unlocked_at else None
            ))
    
    # Create user profile
    user_profile = UserProfile(
        id=user.id,
        name=user.full_name or user.username,
        email=user.email,
        avatar=user.avatar_url,
        settings=UserSettings(
            notifications=user.notifications_enabled,
            darkMode=user.dark_mode,
            language=user.language,
            units=user.units,
            privacy=user.privacy
        ),
        achievements=achievements,
        totalPoints=user.total_points,
        level=user.level,
        joinedAt=user.created_at.isoformat(),
        lastActive=user.last_active.isoformat() if user.last_active else datetime.now().isoformat()
    )
    
    return {
        "data": {
            "user": user_profile,
            "token": access_token
        },
        "status": 200,
        "message": "Login successful",
        "success": True
    }

@app.post("/api/auth/register")
async def api_register(user_data: UserCreate, session: AsyncSession = Depends(get_session)):
    """Frontend compatible registration endpoint"""
    db_service = DatabaseService(session)
    
    try:
        # Create user in database
        user = await db_service.create_user(
            email=user_data.email,
            password=user_data.password,
            full_name=user_data.full_name
        )
        
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.email}, expires_delta=access_token_expires
        )
        
        # Create user profile
        user_profile = UserProfile(
            id=user.id,
            name=user.full_name or user.username,
            email=user.email,
            avatar=user.avatar_url,
            settings=UserSettings(
                notifications=user.notifications_enabled,
                darkMode=user.dark_mode,
                language=user.language,
                units=user.units,
                privacy=user.privacy
            ),
            achievements=[],
            totalPoints=user.total_points,
            level=user.level,
            joinedAt=user.created_at.isoformat(),
            lastActive=user.last_active.isoformat() if user.last_active else datetime.now().isoformat()
        )
        
        return {
            "data": {
                "user": user_profile,
                "token": access_token
            },
            "status": 200,
            "message": "Registration successful",
            "success": True
        }
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@app.post("/api/auth/logout")
async def api_logout(current_user: User = Depends(get_current_active_user)):
    """Frontend compatible logout endpoint"""
    return {
        "data": {},
        "status": 200,
        "message": "Logout successful",
        "success": True
    }

@app.post("/api/auth/refresh")
async def api_refresh_token(current_user: User = Depends(get_current_active_user)):
    """Frontend compatible token refresh endpoint"""
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": current_user.username}, expires_delta=access_token_expires
    )
    
    return {
        "data": {"token": access_token},
        "status": 200,
        "message": "Token refreshed",
        "success": True
    }

@app.get("/api/auth/profile")
async def api_get_profile(current_user: User = Depends(get_current_active_user)):
    """Frontend compatible profile endpoint"""
    user_profile = users_db.get(current_user.username)
    if not user_profile:
        # Create profile if it doesn't exist
        user_profile = UserProfile(
            id=str(uuid.uuid4()),
            name=current_user.full_name or current_user.username,
            email=current_user.email or current_user.username,
            settings=UserSettings(),
            achievements=[],
            totalPoints=0,
            level="Beginner",
            joinedAt=datetime.now().isoformat(),
            lastActive=datetime.now().isoformat()
        )
        users_db[current_user.username] = user_profile
    
    return {
        "data": user_profile,
        "status": 200,
        "message": "Profile retrieved",
        "success": True
    }

# ---------- Carbon Footprint API ----------

@app.post("/api/footprint")
async def api_submit_footprint(
    footprint_data: FootprintSubmission,
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible footprint submission endpoint"""
    footprint_id = str(uuid.uuid4())
    date = footprint_data.date or datetime.now().isoformat()
    
    # Calculate total from categories
    total = sum(footprint_data.categories.values())
    
    # Generate recommendations based on categories
    recommendations = []
    if footprint_data.categories.get("transportation", 0) > 100:
        recommendations.append("Consider using public transportation or carpooling")
    if footprint_data.categories.get("energy", 0) > 50:
        recommendations.append("Switch to energy-efficient appliances and LED lighting")
    if footprint_data.categories.get("food", 0) > 30:
        recommendations.append("Try incorporating more plant-based meals")
    
    footprint = CarbonFootprintData(
        id=footprint_id,
        userId=current_user.username,
        date=date,
        categories=footprint_data.categories,
        total=total,
        recommendations=recommendations,
        comparisonData={
            "previousPeriod": total * 0.9,  # Mock previous period
            "average": 75.5,  # Mock average
            "percentile": 65.0  # Mock percentile
        }
    )
    
    # Store in user's footprint history
    if current_user.username not in footprints_db:
        footprints_db[current_user.username] = []
    footprints_db[current_user.username].append(footprint)
    
    return {
        "data": footprint,
        "status": 200,
        "message": "Footprint submitted successfully",
        "success": True
    }

@app.get("/api/footprint")
async def api_get_footprint_history(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible footprint history endpoint"""
    user_footprints = footprints_db.get(current_user.username, [])
    
    # Pagination
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_footprints = user_footprints[start_idx:end_idx]
    
    total = len(user_footprints)
    has_next = end_idx < total
    has_prev = page > 1
    
    paginated_response = PaginatedResponse(
        data=paginated_footprints,
        total=total,
        page=page,
        limit=limit,
        hasNext=has_next,
        hasPrev=has_prev
    )
    
    return {
        "data": paginated_response,
        "status": 200,
        "message": "Footprint history retrieved",
        "success": True
    }

@app.get("/api/footprint/analytics")
async def api_get_footprint_analytics(
    period: str = Query("month", regex="^(week|month|year)$"),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible footprint analytics endpoint"""
    user_footprints = footprints_db.get(current_user.username, [])
    
    # Mock analytics data
    analytics = {
        "trends": [
            {"date": "2024-01-01", "value": 85.2},
            {"date": "2024-01-02", "value": 78.5},
            {"date": "2024-01-03", "value": 92.1},
            {"date": "2024-01-04", "value": 67.8},
            {"date": "2024-01-05", "value": 73.4}
        ],
        "breakdown": [
            {"category": "Transportation", "percentage": 45, "value": 34.2},
            {"category": "Energy", "percentage": 30, "value": 22.8},
            {"category": "Food", "percentage": 15, "value": 11.4},
            {"category": "Waste", "percentage": 10, "value": 7.6}
        ],
        "insights": [
            "Your transportation emissions are 20% higher than average",
            "Great job reducing energy consumption this month!",
            "Consider trying plant-based meals 2 days per week"
        ],
        "goals": [
            {"target": 50, "current": 76, "progress": 65},
            {"target": 30, "current": 23, "progress": 85}
        ]
    }
    
    return {
        "data": analytics,
        "status": 200,
        "message": "Analytics retrieved",
        "success": True
    }

@app.get("/api/footprint/recommendations")
async def api_get_recommendations(current_user: User = Depends(get_current_active_user)):
    """Frontend compatible recommendations endpoint"""
    recommendations = {
        "personalized": [
            "Switch to LED bulbs to reduce energy consumption by 30%",
            "Use public transportation twice a week to cut transport emissions",
            "Try meatless Mondays to reduce food-related carbon footprint"
        ],
        "trending": [
            "Install a smart thermostat for automatic energy optimization",
            "Choose local and seasonal produce when grocery shopping",
            "Consider carpooling or bike-sharing for short trips"
        ],
        "category": {
            "transportation": [
                "Walk or bike for trips under 2 miles",
                "Combine errands into single trips",
                "Use video conferencing instead of business travel"
            ],
            "energy": [
                "Unplug electronics when not in use",
                "Use cold water for washing clothes",
                "Seal air leaks around windows and doors"
            ],
            "food": [
                "Plan meals to reduce food waste",
                "Choose plant-based proteins twice a week",
                "Buy from local farmers markets"
            ]
        }
    }
    
    return {
        "data": recommendations,
        "status": 200,
        "message": "Recommendations retrieved",
        "success": True
    }

# ---------- Gamification API ----------

@app.get("/api/gamification/achievements")
async def api_get_achievements(current_user: User = Depends(get_current_active_user)):
    """Frontend compatible achievements endpoint"""
    return {
        "data": achievements_db,
        "status": 200,
        "message": "Achievements retrieved",
        "success": True
    }

@app.get("/api/gamification/challenges")
async def api_get_challenges(
    status: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible challenges endpoint"""
    filtered_challenges = challenges_db
    if status:
        filtered_challenges = [c for c in challenges_db if c.status == status]
    
    return {
        "data": filtered_challenges,
        "status": 200,
        "message": "Challenges retrieved",
        "success": True
    }

@app.post("/api/gamification/challenges/{challenge_id}/join")
async def api_join_challenge(
    challenge_id: str = Path(...),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible challenge join endpoint"""
    challenge = next((c for c in challenges_db if c.id == challenge_id), None)
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found")
    
    # Mock joining logic
    challenge.participants += 1
    
    return {
        "data": {
            "success": True,
            "challenge": challenge
        },
        "status": 200,
        "message": "Successfully joined challenge",
        "success": True
    }

@app.get("/api/gamification/leaderboard")
async def api_get_leaderboard(
    type: str = Query("global", regex="^(global|friends|local)$"),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible leaderboard endpoint"""
    # Return top entries based on limit
    limited_leaderboard = leaderboard_db[:limit]
    
    return {
        "data": limited_leaderboard,
        "status": 200,
        "message": "Leaderboard retrieved",
        "success": True
    }

@app.get("/api/gamification/stats")
async def api_get_user_stats(current_user: User = Depends(get_current_active_user)):
    """Frontend compatible user stats endpoint"""
    stats = {
        "points": 1250,
        "level": "Advanced",
        "rank": 15,
        "achievements": achievements_db[:3],  # First 3 achievements
        "activeChallenges": challenges_db[:2],  # First 2 challenges
        "streak": 12
    }
    
    return {
        "data": stats,
        "status": 200,
        "message": "User stats retrieved",
        "success": True
    }

# ---------- Community API ----------

@app.get("/api/community/posts")
async def api_get_posts(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    type: Optional[str] = Query(None),
    tag: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible community posts endpoint"""
    filtered_posts = posts_db
    
    if type:
        filtered_posts = [p for p in filtered_posts if p.type == type]
    if tag:
        filtered_posts = [p for p in filtered_posts if tag in p.tags]
    
    # Pagination
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_posts = filtered_posts[start_idx:end_idx]
    
    total = len(filtered_posts)
    has_next = end_idx < total
    has_prev = page > 1
    
    paginated_response = PaginatedResponse(
        data=paginated_posts,
        total=total,
        page=page,
        limit=limit,
        hasNext=has_next,
        hasPrev=has_prev
    )
    
    return {
        "data": paginated_response,
        "status": 200,
        "message": "Posts retrieved",
        "success": True
    }

@app.post("/api/community/posts")
async def api_create_post(
    post_data: PostCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible create post endpoint"""
    post = CommunityPost(
        id=str(uuid.uuid4()),
        userId=current_user.username,
        userName=current_user.full_name or current_user.username,
        userAvatar="👤",
        content=post_data.content,
        images=post_data.images,
        type=post_data.type,
        likes=0,
        comments=0,
        shares=0,
        createdAt=datetime.now().isoformat(),
        tags=post_data.tags,
        location=post_data.location
    )
    
    posts_db.append(post)
    
    return {
        "data": post,
        "status": 200,
        "message": "Post created successfully",
        "success": True
    }

@app.post("/api/community/posts/{post_id}/like")
async def api_like_post(
    post_id: str = Path(...),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible like post endpoint"""
    post = next((p for p in posts_db if p.id == post_id), None)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Mock like logic
    post.likes += 1
    
    return {
        "data": {
            "liked": True,
            "likes": post.likes
        },
        "status": 200,
        "message": "Post liked",
        "success": True
    }

@app.post("/api/community/posts/{post_id}/comments")
async def api_comment_on_post(
    post_id: str = Path(...),
    comment_data: CommentCreate = Body(...),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible comment on post endpoint"""
    post = next((p for p in posts_db if p.id == post_id), None)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Mock comment logic
    post.comments += 1
    comment = {
        "id": str(uuid.uuid4()),
        "userId": current_user.username,
        "userName": current_user.full_name or current_user.username,
        "content": comment_data.content,
        "createdAt": datetime.now().isoformat()
    }
    
    return {
        "data": {"comment": comment},
        "status": 200,
        "message": "Comment added",
        "success": True
    }

@app.post("/api/community/posts/{post_id}/share")
async def api_share_post(
    post_id: str = Path(...),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible share post endpoint"""
    post = next((p for p in posts_db if p.id == post_id), None)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Mock share logic
    post.shares += 1
    
    return {
        "data": {
            "shared": True,
            "shares": post.shares
        },
        "status": 200,
        "message": "Post shared",
        "success": True
    }

@app.post("/api/community/posts/{post_id}/report")
async def api_report_post(
    post_id: str = Path(...),
    report_data: Dict[str, str] = Body(...),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible report post endpoint"""
    post = next((p for p in posts_db if p.id == post_id), None)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Mock report logic
    return {
        "data": {"reported": True},
        "status": 200,
        "message": "Post reported successfully",
        "success": True
    }

# ---------- Analytics API ----------

@app.post("/api/analytics/events")
async def api_track_event(
    event_data: Dict[str, Any] = Body(...),
    current_user: User = Depends(get_current_active_user)
):
    """Frontend compatible event tracking endpoint"""
    # Mock event tracking
    return {
        "data": {"tracked": True},
        "status": 200,
        "message": "Event tracked successfully",
        "success": True
    }

@app.get("/api/analytics/dashboard")
async def api_get_dashboard_data(current_user: User = Depends(get_current_active_user)):
    """Frontend compatible dashboard analytics endpoint"""
    dashboard_data = {
        "totalUsers": 25000,
        "totalFootprints": 125000,
        "co2Saved": 1200000,  # kg
        "treesPlanted": 54545,
        "activeChallenges": 15,
        "userGrowth": [
            {"date": "2024-01-01", "users": 20000},
            {"date": "2024-01-02", "users": 21500},
            {"date": "2024-01-03", "users": 23000},
            {"date": "2024-01-04", "users": 24200},
            {"date": "2024-01-05", "users": 25000}
        ],
        "popularChallenges": challenges_db[:3],
        "recentAchievements": achievements_db[:3]
    }
    
    return {
        "data": dashboard_data,
        "status": 200,
        "message": "Dashboard data retrieved",
        "success": True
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
