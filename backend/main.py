# main.py
# Python 3.13+. FastAPI app with lifespan-managed resources, CORS, JSON + SSE endpoints.

from __future__ import annotations

import os
import asyncio
from contextlib import asynccontextmanager
from typing import AsyncIterator, Optional, Dict, Any, List

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings
from sqlalchemy import text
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

app = FastAPI(title=settings.app_name, lifespan=lifespan)

# ----------------------------
# Middleware
# ----------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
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

@app.get("/api/kpis", response_model=ChartData)
async def kpis(db: AsyncSession = Depends(get_session)) -> ChartData:
    """
    Return Chart.js-compatible data: labels[] and datasets[], derived from transactions.
    """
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
    try:
        text_out = await client.acomplete(
            prompt=req.prompt, system=req.system, temperature=req.temperature, extra=req.extra
        )
        return AIResponse(text=text_out)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"AI provider error: {exc}") from exc

@app.get("/api/ai/stream")
async def ai_stream(
    prompt: str = Query(..., min_length=1),
    system: Optional[str] = None,
    temperature: float = 0.2,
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
