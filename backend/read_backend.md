# GreenBudget - Backend

## Quick start
1. python -m venv venv
2. source venv/bin/activate  (Windows: venv\Scripts\activate)
3. pip install -r requirements.txt
4. uvicorn backend.main:app --reload --port 8000
5. Open http://127.0.0.1:8000/docs

## Endpoints
- POST /calculate_footprint/?save=false
  - body: ConsumptionData JSON
  - response: breakdown by category + total
  - privacy-first: save=false by default; enable save=true to persist
- GET /recommendations/?car_km=...&electricity_kwh=...
  - response: up to 3 explainable recommendations (ML if model present, else rules)
- GET /history/?limit=20
  - returns recent saved entries (only if save=true was used previously)
- POST /clear_history/
  - deletes all entries

## Models (Pydantic v2)
- See schemas.py; uses ConfigDict and examples in OpenAPI.
- Compatible with FastAPI versions that support Pydantic v2.

## Emission Factors
- Defaults in utils.py; optional region-specific override (EU, US, IN placeholders).
- Document exact sources in /docs/sources.md.

## ML & Explainability
- Optional model at models/footprint_model.joblib loaded on startup.
- If SHAP installed, API ranks contributors using SHAP values; otherwise uses magnitudes.
- Fallback rules provide tips when no model is available.

## Storage & Privacy
- SQLite with WAL mode for better read concurrency; no PII stored.
- Data persisted only when save=true to respect privacy-by-design.
- Clear/delete data endpoints to honor user control.

## Dev notes
- CORS open for demo; restrict in production.
- For deployment, pin Python version and set MODEL_PATH if needed.
