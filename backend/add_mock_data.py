#!/usr/bin/env python3
"""
Mock/AI data loader for GreenBudget/GreenTrack Backend
- Authenticates with JWT (creates user if needed) and sends saved entries
- Supports both structured mock payloads and AI ingestion text
- Resilient HTTP session with retries and timeouts
- Rate-limit friendly (configurable delay) to avoid 429s
"""

from __future__ import annotations

import os
import sys
import json
import time
import argparse
from typing import Dict, Any, List, Optional

import requests
from requests import Response
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry


# ----------------------------
# Configuration (env + CLI)
# ----------------------------

DEFAULT_BASE_URL = os.getenv("BASE_URL", "http://127.0.0.1:8000")
DEFAULT_USERNAME = os.getenv("AUTH_USERNAME", "demo_user")
DEFAULT_PASSWORD = os.getenv("AUTH_PASSWORD", "demo_pass_123")
DEFAULT_REGION = os.getenv("DEFAULT_REGION", "")  # "", "US", "EU", "IN"
DEFAULT_DELAY_SEC = float(os.getenv("DELAY_SEC", "0.7"))  # align with 10/min limiter
DEFAULT_TIMEOUT = float(os.getenv("HTTP_TIMEOUT", "10.0"))
DEFAULT_SOURCE = os.getenv("SOURCE", "mock")  # "mock" or "ai"
DEFAULT_AI_TEXT = os.getenv("AI_TEXT", "Estimate my weekly footprint from commute and home energy use.")
DEFAULT_HISTORY_LIMIT = int(os.getenv("HISTORY_LIMIT", "20"))

# Rate-limit note: backend default per-route is ~10/min; adjust delay if changed server-side
# Streaming endpoints are separate and not used here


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
    # Per-request timeout will be passed in calls; keep session-level defaults simple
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
    """
    Obtain JWT access token via OAuth2 Password flow.
    """
    url = f"{base_url}/login"
    data = {"username": username, "password": password}
    r = session.post(url, data=data)
    if r.status_code == 200:
        tok = r.json().get("access_token")
        return tok
    return None


def signup(session: requests.Session, base_url: str, username: str, password: str) -> bool:
    """
    Create a user account; ignored if already exists.
    """
    url = f"{base_url}/signup"
    payload = {"username": username, "password": password}
    r = session.post(url, json=payload)
    # 201 created, or 400 if already exists (treat as success path)
    return r.status_code in (201, 400)


def ensure_auth(session: requests.Session, base_url: str, username: str, password: str) -> None:
    """
    Guarantee Authorization header is set; try login, then signup+login.
    """
    token = login(session, base_url, username, password)
    if not token:
        # attempt to create then re-login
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
        r = session.get(f"{base_url}/healthz")
        if r.status_code != 200:
            print(f"[warn] Healthz not OK: {r.status_code} {r.text}", file=sys.stderr)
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


# ----------------------------
# Senders
# ----------------------------

def send_mock(session: requests.Session, base_url: str, item: Dict[str, Any]) -> Optional[float]:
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
    # Uses AI ingestion route that extracts ConsumptionData from unstructured text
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
    ap = argparse.ArgumentParser(description="Add mock or AI-ingested data to backend (saved entries).")
    ap.add_argument("--base-url", default=DEFAULT_BASE_URL, help="Backend base URL")
    ap.add_argument("--username", default=DEFAULT_USERNAME, help="Auth username")
    ap.add_argument("--password", default=DEFAULT_PASSWORD, help="Auth password")
    ap.add_argument("--source", default=DEFAULT_SOURCE, choices=["mock", "ai"], help="Data source")
    ap.add_argument("--ai-text", default=DEFAULT_AI_TEXT, help="Text for AI ingestion (when --source ai)")
    ap.add_argument("--region", default=DEFAULT_REGION, help="Region override (US, EU, IN), optional")
    ap.add_argument("--delay", type=float, default=DEFAULT_DELAY_SEC, help="Delay seconds between requests")
    ap.add_argument("--timeout", type=float, default=DEFAULT_TIMEOUT, help="HTTP timeout seconds")
    ap.add_argument("--history-limit", type=int, default=DEFAULT_HISTORY_LIMIT, help="History entries to fetch")
    return ap.parse_args()


def main():
    # Windows console UTF-8 support (optional)
    if sys.platform == "win32":
        try:
<<<<<<< Updated upstream
            import codecs
            sys.stdout = codecs.getwriter("utf-8")(sys.stdout.detach())
        except Exception:
            pass

    args = parse_args()

    session = make_session(args.timeout)

    # Health check (non-fatal)
    check_health(session, args.base_url)

    # Ensure auth (JWT via OAuth2 Password flow)
=======
            # Test connection first
            test_response = requests.get(f"{BASE_URL}/")
            print(f"Backend connection: {test_response.status_code}")
            
            # Send POST request to calculate_footprint with save=true
            url = f"{BASE_URL}/calculate_footprint/?save=true"
            
            response = requests.post(
                url,
                json=scenario["data"]
            )
            
            if response.status_code == 200:
                result = response.json()
                total_co2 = result["breakdown"]["total"]
                print(f"SUCCESS {scenario['name']}: {total_co2:.2f} kg CO2/week")
            else:
                print(f"FAILED to add {scenario['name']}: {response.status_code}")
                print(f"   Error: {response.text}")
                
        except Exception as e:
            print(f"ERROR adding {scenario['name']}: {str(e)}")
    
    # Check history
>>>>>>> Stashed changes
    try:
        ensure_auth(session, args.base_url, args.username, args.password)
        print(f"Authenticated as '{args.username}'")
    except Exception as e:
        print(f"[fatal] auth failed: {e}", file=sys.stderr)
        sys.exit(1)

    # Execute flow
    if args.source == "mock":
        print("Adding mock scenarios (saved=true)...")
        for i, item in enumerate(MOCK_SCENARIOS, start=1):
            # optional region override
            if args.region:
                item = {
                    "name": item["name"],
                    "data": {**item["data"], "region": args.region}
                }
            try:
                total = send_mock(session, args.base_url, item)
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
