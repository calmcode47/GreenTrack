#!/usr/bin/env python3
"""
populate_data.py — Populate GreenBudget/GreenTrack via HTTP API

- Authenticates with JWT (creates user if needed) and posts saved entries
- Supports structured mock payloads and optional AI ingestion text
- Resilient HTTP session with retries, timeouts, and backoff
- Rate-limit friendly (configurable delay) and environment/CLI configurable
"""

from __future__ import annotations

import os
import sys
import json
import time
import argparse
from typing import Dict, Any, List, Optional

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry


# ----------------------------
# Configuration (env + CLI)
# ----------------------------

DEFAULT_BASE_URL = os.getenv("BASE_URL", "http://127.0.0.1:8000")
DEFAULT_USERNAME = os.getenv("AUTH_USERNAME", "demo_user")
DEFAULT_PASSWORD = os.getenv("AUTH_PASSWORD", "demo_pass_123")
DEFAULT_REGION = os.getenv("DEFAULT_REGION", "").strip()  # "", "US", "EU", "IN"
DEFAULT_DELAY_SEC = float(os.getenv("DELAY_SEC", "0.7"))  # align with 10/min limiter
DEFAULT_TIMEOUT = float(os.getenv("HTTP_TIMEOUT", "10.0"))
DEFAULT_SOURCE = os.getenv("SOURCE", "mock")  # "mock" or "ai"
DEFAULT_AI_TEXT = os.getenv("AI_TEXT", "Estimate my weekly footprint from commute and home energy use.")
DEFAULT_HISTORY_LIMIT = int(os.getenv("HISTORY_LIMIT", "20"))


# ----------------------------
# Resilient HTTP session
# ----------------------------

def make_session(timeout_sec: float) -> requests.Session:
    s = requests.Session()
    retries = Retry(
        total=5,
        backoff_factor=0.3,
        status_forcelist=(429, 500, 502, 503, 504),
        allowed_methods=frozenset(["GET", "POST"]),
        raise_on_status=False,
    )
    adapter = HTTPAdapter(max_retries=retries, pool_connections=10, pool_maxsize=20)
    s.mount("http://", adapter)
    s.mount("https://", adapter)
    s.headers.update({"Accept": "application/json"})
    # Per-request timeout will be passed later
    s.request = _wrap_with_timeout(s.request, timeout_sec)
    return s


def _wrap_with_timeout(fn, timeout_sec: float):
    def inner(method, url, **kwargs):
        if "timeout" not in kwargs:
            kwargs["timeout"] = timeout_sec
        return fn(method, url, **kwargs)
    return inner


# ----------------------------
# Auth (JWT via OAuth2 Password)
# ----------------------------

def login(session: requests.Session, base_url: str, username: str, password: str) -> Optional[str]:
    url = f"{base_url}/login"
    data = {"username": username, "password": password}
    r = session.post(url, data=data)
    if r.status_code == 200:
        tok = r.json().get("access_token")
        return tok
    return None


def signup(session: requests.Session, base_url: str, username: str, password: str) -> bool:
    url = f"{base_url}/signup"
    payload = {"username": username, "password": password}
    r = session.post(url, json=payload)
    # 201 created, or 400 if already exists (treat as acceptable)
    return r.status_code in (201, 400)


def ensure_auth(session: requests.Session, base_url: str, username: str, password: str) -> None:
    token = login(session, base_url, username, password)
    if not token:
        signup(session, base_url, username, password)
        token = login(session, base_url, username, password)
    if not token:
        raise RuntimeError("Authentication failed: unable to obtain access token")
    session.headers.update({"Authorization": f"Bearer {token}"})


# ----------------------------
# Health check
# ----------------------------

def check_health(session: requests.Session, base_url: str) -> None:
    try:
        r = session.get(f"{base_url}/")
        if r.status_code != 200:
            print(f"[warn] Backend not ready: {r.status_code} {r.text}", file=sys.stderr)
    except Exception as e:
        print(f"[warn] Health check error: {e}", file=sys.stderr)


# ----------------------------
# Data sources
# ----------------------------

MOCK_SCENARIOS: List[Dict[str, Any]] = [
    {
        "name": "Urban Commuter",
        "data": {
            "car_km": 120.0, "bus_km": 30.0, "train_km": 20.0,
            "flight_hrs": 0.0, "electricity_kwh": 180.0, "meat_kg": 3.5,
            "region": "US", "unit_period": "weekly"
        }
    },
    {
        "name": "Frequent Traveler",
        "data": {
            "car_km": 80.0, "bus_km": 10.0, "train_km": 50.0,
            "flight_hrs": 4.0, "electricity_kwh": 220.0, "meat_kg": 5.0,
            "region": "EU", "unit_period": "weekly"
        }
    },
    {
        "name": "Eco-Conscious User",
        "data": {
            "car_km": 20.0, "bus_km": 40.0, "train_km": 60.0,
            "flight_hrs": 0.5, "electricity_kwh": 120.0, "meat_kg": 1.0,
            "region": "IN", "unit_period": "weekly"
        }
    },
    {
        "name": "High Carbon Lifestyle",
        "data": {
            "car_km": 250.0, "bus_km": 5.0, "train_km": 0.0,
            "flight_hrs": 6.0, "electricity_kwh": 350.0, "meat_kg": 8.0,
            "region": "US", "unit_period": "weekly"
        }
    },
    {
        "name": "Student Lifestyle",
        "data": {
            "car_km": 10.0, "bus_km": 50.0, "train_km": 25.0,
            "flight_hrs": 0.0, "electricity_kwh": 100.0, "meat_kg": 2.0,
            "region": "EU", "unit_period": "weekly"
        }
    },
]


def load_scenarios_from_file(path: str) -> List[Dict[str, Any]]:
    with open(path, "r", encoding="utf-8") as f:
        payload = json.load(f)
    scenarios: List[Dict[str, Any]] = []
    if isinstance(payload, list):
        for i, item in enumerate(payload, start=1):
            if isinstance(item, dict) and "data" in item and isinstance(item["data"], dict):
                scenarios.append({"name": item.get("name") or f"Scenario {i}", "data": item["data"]})
            elif isinstance(item, dict):
                scenarios.append({"name": f"Scenario {i}", "data": item})
    return scenarios


# ----------------------------
# Senders
# ----------------------------

def send_calculate(session: requests.Session, base_url: str, item: Dict[str, Any]) -> Optional[float]:
    url = f"{base_url}/calculate_footprint/"
    params = {"save": "true"}
    r = session.post(url, params=params, json=item["data"])
    if r.status_code == 200:
        result = r.json()
        return float(result["breakdown"]["total"])
    else:
        print(f"[fail] {item.get('name', 'mock')} -> {r.status_code}: {r.text}", file=sys.stderr)
        return None


def send_ai(session: requests.Session, base_url: str, text: str, region: Optional[str]) -> Optional[float]:
    url = f"{base_url}/ai/ingest"
    params = {"save": "true"}
    if region:
        params["region"] = region
    r = session.post(url, params=params, json={"text": text})
    if r.status_code == 200:
        result = r.json()
        return float(result["breakdown"]["total"])
    else:
        print(f"[fail] ai -> {r.status_code}: {r.text}", file=sys.stderr)
        return None


def print_history_count(session: requests.Session, base_url: str, limit: int) -> None:
    r = session.get(f"{base_url}/history/", params={"limit": str(limit)})
    if r.status_code == 200:
        history = r.json().get("history", [])
        print(f"\nTotal entries in database: {len(history)}")
    else:
        print(f"[warn] history -> {r.status_code}: {r.text}", file=sys.stderr)


# ----------------------------
# CLI & main
# ----------------------------

def parse_args() -> argparse.Namespace:
    ap = argparse.ArgumentParser(description="Populate backend with saved entries via API (mock or AI).")
    ap.add_argument("--base-url", default=DEFAULT_BASE_URL, help="Backend base URL")
    ap.add_argument("--username", default=DEFAULT_USERNAME, help="Auth username")
    ap.add_argument("--password", default=DEFAULT_PASSWORD, help="Auth password")
    ap.add_argument("--source", default=DEFAULT_SOURCE, choices=["mock", "ai"], help="Data source")
    ap.add_argument("--ai-text", default=DEFAULT_AI_TEXT, help="Text for AI ingestion (when --source ai)")
    ap.add_argument("--region", default=DEFAULT_REGION, help="Region override (US, EU, IN), optional")
    ap.add_argument("--delay", type=float, default=DEFAULT_DELAY_SEC, help="Delay seconds between requests")
    ap.add_argument("--timeout", type=float, default=DEFAULT_TIMEOUT, help="HTTP timeout seconds")
    ap.add_argument("--history-limit", type=int, default=DEFAULT_HISTORY_LIMIT, help="History entries to fetch")
    ap.add_argument("--input", help="Optional JSON file with scenarios")
    return ap.parse_args()


def main():
    # Windows console UTF-8 support (optional)
    if sys.platform == "win32":
        try:
            import codecs
            sys.stdout = codecs.getwriter("utf-8")(sys.stdout.detach())
        except Exception:
            pass

    args = parse_args()
    session = make_session(args.timeout)

    # Health check (non-fatal)
    check_health(session, args.base_url)

    # Ensure auth (JWT via OAuth2 Password flow)
    try:
        ensure_auth(session, args.base_url, args.username, args.password)
        print(f"Authenticated as '{args.username}'")
    except Exception as e:
        print(f"[fatal] auth failed: {e}", file=sys.stderr)
        sys.exit(1)

    # Load scenarios
    scenarios = None
    if args.input:
        try:
            scenarios = load_scenarios_from_file(args.input)
        except Exception as e:
            print(f"[warn] Failed to read {args.input}: {e}; falling back to built-in scenarios")
    if scenarios is None:
        scenarios = MOCK_SCENARIOS

    # Execute flow
    if args.source == "mock":
        print("Adding mock scenarios (saved=true)...")
        for i, item in enumerate(scenarios, start=1):
            # optional region override
            if args.region:
                item = {"name": item["name"], "data": {**item["data"], "region": args.region}}
            try:
                total = send_calculate(session, args.base_url, item)
                if total is not None:
                    print(f"#{i:02d} {item['name']}: {total:.2f} kg CO2/week - OK")
                else:
                    print(f"#{i:02d} {item['name']}: FAILED", file=sys.stderr)
            except Exception as e:
                print(f"#{i:02d} {item['name']}: ERROR - {e}", file=sys.stderr)
            time.sleep(max(args.delay, 0.0))
    else:
        print("Adding AI-ingested entry (saved=true)...")
        try:
            total = send_ai(session, args.base_url, args.ai_text, args.region or None)
            if total is not None:
                print(f"AI: {total:.2f} kg CO2/week - OK")
            else:
                print("AI: FAILED", file=sys.stderr)
        except Exception as e:
            print(f"AI: ERROR - {e}", file=sys.stderr)

    # Show history count
    try:
        print_history_count(session, args.base_url, args.history_limit)
    except Exception as e:
        print(f"[warn] history check error: {e}", file=sys.stderr)


if __name__ == "__main__":
    main()
