# GreenTrack Backend

Privacy‑first carbon footprint calculator with explainable recommendations, secured with JWT auth, optional AI ingestion for real‑time data, low‑latency SSE streaming, and built‑in rate limiting, metrics, and tracing.

## Overview
- FastAPI service with Pydantic v2 models and ORJSON as the default response class for fast JSON serialization.
- SQLite database configured with WAL mode and busy timeouts for better concurrency, managed through a thin db layer.
- Prometheus metrics exposed at /metrics, rate limiting on key routes, and optional OpenTelemetry tracing.
- Secure endpoints with OAuth2 Password + Bearer JWT and hashed passwords (bcrypt).

## Key Features
- OAuth2 Password + Bearer JWT authentication via python‑jose; passwords hashed using Passlib bcrypt.
- Region‑aware emission factor registry and per‑category explanations (formula + source).
- Deterministic, rules‑based recommendations with optional SHAP‑guided ranking if a model is available.
- AI ingestion route to extract structured activity data from unstructured text.
- Server‑Sent Events (SSE) streaming endpoint for real‑time updates without polling.

## Project Layout
- main.py — App wiring, routes (system, auth, core, AI, streaming), middleware, rate limits, metrics, tracing.
- security.py — JWT creation/verification, password hashing, get_current_user dependency.
- db.py — SQLite connections with WAL/busy_timeout, idempotent migrations, entries + users tables, helpers.
- utils.py — Factors (global + regional overrides), compute_carbon, human‑readable explanations.
- model_utils.py — Model loading (joblib), SHAP‑based ranking (optional), rule‑based recommendations.
- schemas.py — Pydantic v2 models for request/response: ConsumptionData, FootprintBreakdown, Recommendations, Auth.
- ai_client.py — Async httpx client for AI ingestion (HTTP/2, pooling, retries, timeouts).
- add_mock_data.py / populate_data.py — Authenticates (JWT) and populates via API; rate‑limit friendly.
- direct_populate.py — Writes directly to SQLite via db helpers (dev/staging only).

## Cross-Platform Scripts
- start_backend.sh — macOS/Linux launcher for dev/prod modes.
- start_backend.bat — Windows Command Prompt launcher for dev/prod modes.
- start_backend.ps1 — Windows PowerShell launcher for dev/prod modes.

## Setup
1. Create and activate a Python virtual environment:

   ```bash
   # macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   
   # Windows
   python -m venv venv
   venv\Scripts\activate
   ```

2. Install dependencies: 
   ```bash
   pip install -r requirements.txt
   ```

3. Initialize the database (idempotent): 
   ```bash
   python -c "from db import init_db; init_db(); print('DB ready')"
   ```

## Running

### Using Cross-Platform Scripts

```bash
# macOS/Linux
./start_backend.sh dev 8000    # Development mode on port 8000
./start_backend.sh prod 8000   # Production mode on port 8000

# Windows (Command Prompt)
start_backend.bat dev 8000     # Development mode on port 8000
start_backend.bat prod 8000    # Production mode on port 8000

# Windows (PowerShell)
.\start_backend.ps1 -Env dev -Port 8000    # Development mode on port 8000
.\start_backend.ps1 -Env prod -Port 8000   # Production mode on port 8000
```

### Using uvicorn directly

- Development (reload):
  ```bash
  uvicorn main:app --host 0.0.0.0 --port 8000 --reload
  ```

- Production (multi‑worker):
  ```bash
  uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
  ```

## Environment Variables
- SECRET_KEY — JWT signing secret (required in production).
- ACCESS_TOKEN_EXPIRE_MINUTES — Access token lifetime (default 30).
- DB_FILE — SQLite path (default: ./data.db).
- AI_INGEST_URL — AI ingestion endpoint for /ai/ingest and /stream/ai.
- FACTOR_VERSION — Tag persisted with entries (default v1).

## API Documentation

Once the server is running, you can access the interactive API documentation at:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc