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
    port: int = int(os.getenv("PORT", "8000"))
    debug: bool = os.getenv("DEBUG", "0") == "1"
    
    # Security
    jwt_secret_key: str = os.getenv("JWT_SECRET_KEY", "your-secret-key")
    jwt_algorithm: str = os.getenv("JWT_ALGORITHM", "HS256")
    access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))

settings = Settings()

# ----------------------------
# Lifespan: startup/shutdown
# ----------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB and AI client once at startup
    await init_db(create=False)
    app.state.ai_client = AIClient(
        AIClientConfig(
            provider=settings.ai_provider,
            model=settings.ai_model,
            max_concurrency=5,
            timeout_s=60.0,
        )
    )
    yield
    # Cleanup on shutdown
    await close_db()

app = FastAPI(
    title="GreenBudget Backend",
    description="Privacy-first carbon footprint calculator with explainable recommendations.",
    version="0.4.0",
    default_response_class=ORJSONResponse,  # faster JSON serialization for non-streaming routes
    lifespan=lifespan
)

# ----------------------------
# Middleware
# ----------------------------

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if os.getenv('ENV') == 'development' else [settings.frontend_origin, "http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------
# Schemas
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

# ----------------------------
# Routes
# ----------------------------

@app.get("/healthz")
async def healthz() -> Dict[str, Any]:
    db_ok = await ping_db()
    return {"ok": True, "db": db_ok}

<<<<<<< HEAD
@app.get("/api/kpis", response_model=ChartData)
async def kpis(db: AsyncSession = Depends(get_session)) -> ChartData:
=======

@app.get("/readyz")
async def readyz():
    # If you later add external deps, check connectivity here
    return {"ready": True, "factor_version": FACTOR_VERSION}


@app.get("/")
async def root():
    return {"message": "GreenBudget Backend Running 🚀"}


# ---------- Auth endpoints ----------

@app.post("/signup", status_code=status.HTTP_201_CREATED)
@limiter.limit("10/minute")
async def signup(
    request: Request,
    username: str = Body(..., embed=True),
    password: str = Body(..., embed=True)
):
>>>>>>> 28763ff (Update backend and frontend code with authentication and UI improvements)
    """
    Return Chart.js-compatible data: labels[] and datasets[], derived from transactions.
    """
<<<<<<< HEAD
    # Aggregate last 12 months by month label
    q = text("""
        SELECT
          to_char(date_trunc('month', created_at), 'Mon YYYY') AS label,
          SUM(amount)::float AS total
        FROM transactions
        GROUP BY 1
        ORDER BY MIN(date_trunc('month', created_at)) ASC
        LIMIT 12
    """)
    rows = (await db.execute(q)).all()
    labels = [r for r in rows]
    data = [float(r[42]) for r in rows]
    return ChartData(labels=labels, datasets=[ChartDataset(label="Revenue", data=data)])

@app.post("/api/ai/complete", response_model=AIResponse)
async def ai_complete(req: AIRequest) -> AIResponse:
    client: AIClient = app.state.ai_client
=======
    username = username.strip()
    if not username or not password:
        raise HTTPException(status_code=400, detail="username and password are required")
    if get_user_by_username(username):
        raise HTTPException(status_code=400, detail="Username already exists")
    ph = hash_password(password)
>>>>>>> 28763ff (Update backend and frontend code with authentication and UI improvements)
    try:
        text_out = await client.acomplete(
            prompt=req.prompt, system=req.system, temperature=req.temperature, extra=req.extra
        )
        return AIResponse(text=text_out)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"AI provider error: {exc}") from exc

<<<<<<< HEAD
@app.get("/api/ai/stream")
async def ai_stream(
    prompt: str = Query(..., min_length=1),
    system: Optional[str] = None,
    temperature: float = 0.2,
=======

@app.post("/token")
@limiter.limit("10/minute")
async def login(request: Request, username: str = Form(...), password: str = Form(...)):
    """
    OAuth2 Password flow: returns an access token for Authorization: Bearer <token>.
    """
    user = get_user_by_username(username)
    if not user or not verify_password(password, user["password_hash"]):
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
>>>>>>> 28763ff (Update backend and frontend code with authentication and UI improvements)
):
    client: AIClient = app.state.ai_client

    async def event_gen():
        try:
            async for chunk in client.astream(prompt=prompt, system=system, temperature=temperature):
                # SSE framing: data: <chunk>\n\n
                yield f"data: {chunk}\n\n"
            yield "event: end\ndata: [DONE]\n\n"
        except asyncio.CancelledError:
            # Client disconnected
            return
        except Exception as exc:
            err = str(exc).replace("\n", " ")
            yield f"event: error\ndata: {err}\n\n"

    headers = {
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no",  # for Nginx buffering
    }
    return StreamingResponse(event_gen(), media_type="text/event-stream", headers=headers)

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
        workers=1 if settings.debug else 1,
    )
