# GreenBudget Backend

## Overview
GreenBudget is a privacy-first FastAPI service that computes transparent, region-aware carbon footprints and returns explainable recommendations with minimal data collection. This document covers quick start, configuration, endpoints, models, factors, explainability, storage/privacy, observability, and a concise changelog for judges and contributors.

## Quick start
1. python -m venv venv
2. source venv/bin/activate  (Windows: venv\Scripts\activate)
3. pip install -r requirements.txt
4. uvicorn main:app --reload --port 8000
5. Open http://127.0.0.1:8000/docs to explore and test endpoints.

Notes
- OpenAPI is available at /docs.
- Prometheus metrics are exposed at /metrics.

## Configuration
- Environment variables:
  - DB_FILE: Path to SQLite file (default: ./data.db).
  - MODEL_PATH: Optional scikit-learn/joblib model path (default: models/footprint_model.joblib).
- Defaults:
  - SQLite database in the project directory.
  - Open CORS for demo.
  - Optional model loading if present.

## Endpoints

### Health and readiness
- GET /healthz
  - Purpose: liveness probe.
  - Response: { "status": "ok" }.
- GET /readyz
  - Purpose: readiness probe (basic).
  - Response: { "ready": true, "factor_version": "v1" }.

### Metrics
- GET /metrics
  - Purpose: Prometheus metrics (request counts, latency histograms, error rates).
  - Enabled by prometheus-fastapi-instrumentator.

### Calculate footprint
- POST /calculate_footprint/?save=false
  - Purpose: calculate category-wise emissions and total; save=true persists a minimal entry for trends.
  - Request body (ConsumptionData):
    - car_km, bus_km, train_km, flight_hrs, electricity_kwh, meat_kg.
    - Optional: region (e.g., "EU","US","IN"), unit_period ("weekly" default).
  - Response (CalculateResponse):
    - breakdown: { car, bus, train, flight, electricity, meat, total } (kg CO₂).
    - message: "calculated successfully".
    - Optional additive fields: factor_version (e.g., "v1"), explanations[] (per-category math + source).

Notes
- Region-aware factors are selected via the optional region field with a global fallback.
- When save=true, only non-PII totals and inputs are persisted along with region and factor_version.

### Recommendations
- GET /recommendations/?car_km=...&bus_km=...&train_km=...&flight_hrs=...&electricity_kwh=...&meat_kg=...&region=...
  - Purpose: up to 3 explainable recommendations.
  - Behavior: deterministic rules; if an optional model is loaded, SHAP-based ranking may prioritize contributors.

### History and deletion
- GET /history/?limit=20
  - Purpose: return recent saved entries (only if save=true was used previously).
  - Limits: capped to 1–200 to keep queries light.
- POST /clear_history/
  - Purpose: delete all saved entries (irreversible).

## Models

### Request models (Pydantic v2)
- ConsumptionData
  - Non-negative floats for usage totals.
  - Optional: region (e.g., "EU","US","IN"), unit_period ("weekly" default).
  - Validation ensures predictable and clear errors in /docs UI.

### Response models
- FootprintBreakdown
  - car, bus, train, flight, electricity, meat, total (kg CO₂).
- CalculateResponse
  - breakdown and message; optional factor_version and explanations[] with per-category formula text and source.
- RecommendationsResponse
  - recommendations: list of { title, reason, estimated_saving_kg }.

## Emission factors
- Transport
  - Per-km intensities for car, bus, and train; global defaults with regional overrides (e.g., "IN" grid differs from "EU").
- Electricity
  - kg CO₂/kWh factors support region overrides.
- Sources
  - Document exact sources in /docs/sources.md and keep a factor_version for traceability.

## Explainability
- Per-category explanations
  - Each calculation can include explanations[] with formula strings like “car_km × factor = kg CO₂” and a human-readable source label.
- Recommendations
  - Titles, reasons, and estimated_saving_kg are stable and deterministic.
  - If available, SHAP is used for ranking contributors, while rule templates generate the tips for clarity.

## Storage and privacy
- Opt-in storage
  - Data is persisted only when save=true; no PII collected.
- Fields stored
  - Numeric inputs, total, region, factor_version for auditability and trends.
- Deletion
  - POST /clear_history/ purges all entries.
- Defaults
  - Local-first and minimal collection to align with privacy-by-design principles.

## Observability and limits
- Rate limiting
  - Conservative per-route limit (e.g., 10/min) to prevent overload and stabilize demos. 429 JSON returned on bursts.
- Metrics
  - Prometheus /metrics exposed by default.
- Tracing (optional)
  - If OpenTelemetry packages are present, FastAPI auto-instrumentation can be enabled without code changes to the client.

## Development tips
- Keep main.py thin
  - Leave compute logic in utils.py and model logic in model_utils.py.
- Use /docs
  - Validate requests and responses interactively during development and judging.

## Testing
- Golden tests
  - Post known inputs and assert totals plus explanation structure so factor changes don’t silently alter results.
- DB tests
  - Use in-memory SQLite for isolated, fast tests while exercising real schema paths.

## Requirements
- Core
  - fastapi, uvicorn[standard], pydantic
- Optional model
  - scikit-learn, joblib, numpy, pandas
- Observability
  - slowapi (rate limiting), prometheus-fastapi-instrumentator, opentelemetry-instrumentation-fastapi, opentelemetry-sdk, opentelemetry-exporter-otlp

## Endpoint reference

| Endpoint               | Method | Purpose                 | Input                                | Output                      |
|------------------------|--------|-------------------------|--------------------------------------|-----------------------------|
| /healthz               | GET    | Liveness                | None                                 | { status }                  |
| /readyz                | GET    | Readiness               | None                                 | { ready, factor_version }   |
| /metrics               | GET    | Prometheus scrape       | None                                 | Text/metrics                |
| /calculate_footprint/  | POST   | Compute footprint       | ConsumptionData JSON (+ save=true)   | CalculateResponse           |
| /recommendations/      | GET    | Explainable tips        | Query params (+ optional region)     | RecommendationsResponse     |
| /history/              | GET    | Recent entries          | limit                                | { history: [...] }          |
| /clear_history/        | POST   | Delete all entries      | None                                 | { message }                 |

## Changelog
- Added rate limiting with friendly 429s on bursts.
- Added /healthz and /readyz endpoints.
- Added /metrics for Prometheus.
- Unified factor usage and optional region in recommendations.
- Added per-category explanations and factor_version (additive fields) in calculate responses.
- Enriched DB entries with region and factor_version while keeping storage opt-in and non-PII.
