# GreenBudget Backend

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
- start_backend.bat / start_backend.ps1 — Windows launchers for dev/prod modes.

## Setup
1. Create and activate a Python virtual environment.
2. Install dependencies: `pip install -r requirements.txt`.
3. Initialize the database (idempotent): `python -c "from db import init_db; init_db(); print('DB ready')"`.

## Running
- Development (reload):
  - `uvicorn main:app --host 0.0.0.0 --port 8000 --reload`
  - Or use start scripts: `start_backend.bat` or `./start_backend.ps1 -Env dev`
- Production (multi‑worker):
  - `uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4`
  - Or: `./start_backend.ps1 -Env prod -Workers 4`

## Environment Variables
- SECRET_KEY — JWT signing secret (required in production).
- ACCESS_TOKEN_EXPIRE_MINUTES — Access token lifetime (default 30).
- DB_FILE — SQLite path (default: ./data.db).
- AI_INGEST_URL — AI ingestion endpoint for /ai/ingest and /stream/ai.
- FACTOR_VERSION — Tag persisted with entries (default v1).

## Authentication
- Signup: `POST /signup` with JSON `{ "username": "...", "password": "..." }` → 201 created (or 400 if exists).
- Login: `POST /login` with form fields `username`, `password` → `{ "access_token": "...", "token_type": "bearer" }`.
- Provide `Authorization: Bearer <token>` to call protected routes:
  - `/calculate_footprint`, `/recommendations`, `/history`, `/clear_history`, `/ai/ingest`, `/stream/ai`.

## Core Endpoints
- `POST /calculate_footprint/?save=true|false`
  - Body: `ConsumptionData` (car_km, bus_km, train_km, flight_hrs, electricity_kwh, meat_kg, region?, unit_period?)
  - Returns: `CalculateResponse` with `breakdown` (kg CO₂ by category + total). Saves entry when `save=true`.
- `GET /recommendations/`
  - Query params: car_km, bus_km, train_km, flight_hrs, electricity_kwh, meat_kg, region?
  - Returns: up to 3 recommendations (title, reason, estimated_saving_kg), model‑guided if available.

## History Management
- `GET /history/?limit=20` — Returns recent entries (id, timestamp, inputs, total, region, factor_version).
- `POST /clear_history/` — Irreversibly deletes all entries.

## AI Ingestion
- `POST /ai/ingest?region=...&save=true|false`
  - Body: `{ "text": "unstructured description of weekly activities..." }`
  - Uses an async AI client (httpx) to extract `ConsumptionData`, computes and returns breakdown, optionally saves.

## Streaming (SSE)
- `GET /stream/ai?query=...&region=...&period_sec=1.0&save=false`
  - Server‑Sent Events (Content‑Type: text/event-stream) for periodic AI‑derived updates:
  - Frames format: `data: {"tick": i, "inputs": {...}, "breakdown": {...}}` followed by a blank line.
  - Browser usage: `new EventSource("/stream/ai?...")`.

## Rate Limiting and Metrics
- SlowAPI: global default `10/minute`; per‑route limits can override via `@limiter.limit("...")`.
- Prometheus metrics: `/metrics` via Instrumentator; integrate with Prometheus + Grafana dashboards.

## Performance Notes
- ORJSONResponse as default for non‑streaming routes reduces latency and CPU.
- Use multiple Uvicorn workers in production to leverage multiple CPU cores.
- SQLite configured with WAL journaling and busy_timeout to reduce lock contention; write path serialized lightly.

## CORS
- CORS middleware enabled; in production, restrict `allow_origins` to trusted frontend domains.
- `allow_methods`/`allow_headers` can be narrowed based on frontend usage.

## Tracing (Optional)
- OpenTelemetry FastAPI instrumentation may be enabled; export OTLP traces to Jaeger/Tempo or APM tools.
- If not configured, tracing code is a harmless no‑op.

## VS Code Tips
- Select the correct venv interpreter in VS Code.
- If Pylance shows unresolved imports, add `"python.analysis.extraPaths": ["${workspaceFolder}"]` to `.vscode/settings.json`.
- Ensure all dependencies (passlib[bcrypt], python‑jose, httpx, shap, etc.) are installed in the active venv.

## Security Notes
- Store and rotate SECRET_KEY securely (env/secret manager). Keep tokens short‑lived.
- Enforce auth on all data‑mutating and streaming routes; restrict CORS in production.
- Consider feature flags to toggle mock vs AI sources without redeploys.

## Monitoring
- Scrape `/metrics` with Prometheus; watch request latency, error rate, and RPS.
- Add logs and tracing for issue diagnosis in staging/production.

## Deployment
- Use Uvicorn with workers (or a process manager) and set environment variables externally.
- Persist SQLite on durable storage; consider moving to a managed relational DB for higher write throughput.
- Configure reverse proxy (e.g., Nginx) to pass through SSE (no buffering) and handle TLS/HTTP/2 as needed.
