#!/usr/bin/env python3
"""
AI ingestion client for GreenBudget/GreenTrack Backend

- Asynchronous HTTP client (httpx) with connection pooling, HTTP/2, timeouts, and retries
- Extracts structured ConsumptionData from unstructured text via a configurable AI endpoint
- Validates and sanitizes results with Pydantic (schemas.ConsumptionData)
- Environment-driven configuration for provider URL, API key, and performance tuning
"""

from __future__ import annotations

import os
import asyncio
from typing import Optional, Dict, Any, Callable

import httpx
from pydantic import ValidationError

from schemas import ConsumptionData


class AIClient:
    """
    Async AI ingestion client that calls a configurable HTTP endpoint which returns
    structured fields for ConsumptionData. The endpoint is expected to accept:
      { "text": <str>, "region": <optional str>, "unit_period": <optional str> }
    and return either a flat dict or { "data": { ... } } with numeric fields. 
    """

    def __init__(
        self,
        base_url: Optional[str] = None,
        api_key: Optional[str] = None,
        timeout_sec: float = 10.0,
        max_retries: int = 3,
        backoff_factor: float = 0.3,
        max_keepalive_connections: int = 20,
        max_connections: int = 40,
    ) -> None:
        # Configuration via args or environment (AI_INGEST_URL, AI_API_KEY)
        self.base_url: str = base_url or os.getenv("AI_INGEST_URL", "").strip()
        if not self.base_url:
            raise RuntimeError("AI_INGEST_URL not configured for AIClient")  # env-driven settings recommended

        self.api_key: Optional[str] = api_key or os.getenv("AI_API_KEY", "").strip() or None
        self.max_retries = max(0, int(max_retries))
        self.backoff_factor = float(backoff_factor)

        # High-performance async HTTP client with HTTP/2 and connection pooling
        limits = httpx.Limits(
            max_keepalive_connections=max_keepalive_connections,
            max_connections=max_connections,
        )
        timeout = httpx.Timeout(timeout=timeout_sec)

        headers: Dict[str, str] = {"Accept": "application/json", "Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        self._client = httpx.AsyncClient(
            http2=True,
            limits=limits,
            timeout=timeout,
            headers=headers,
        )

    async def __aenter__(self) -> "AIClient":
        return self

    async def __aexit__(self, exc_type, exc, tb) -> None:
        await self.aclose()

    async def aclose(self) -> None:
        """Close the underlying HTTP client."""
        await self._client.aclose()

    async def _post_json(self, url: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        """
        POST JSON with bounded retries and exponential backoff on transport/server errors.
        """
        last_exc: Optional[Exception] = None
        for attempt in range(1, self.max_retries + 2):  # e.g., 3 retries -> up to 4 total attempts
            try:
                resp = await self._client.post(url, json=payload)
                # Retry on transient 5xx; httpx raises on 4xx/5xx after raise_for_status
                if 500 <= resp.status_code < 600:
                    raise httpx.HTTPStatusError(
                        f"Server error {resp.status_code}",
                        request=resp.request,
                        response=resp,
                    )
                resp.raise_for_status()
                data = resp.json()
                if not isinstance(data, dict):
                    raise ValueError("AI response must be a JSON object")
                return data
            except (httpx.TransportError, httpx.HTTPStatusError, ValueError) as e:
                last_exc = e
                if attempt > self.max_retries:
                    break
                # Exponential backoff with cap to avoid long pauses
                await asyncio.sleep(min(self.backoff_factor * (2 ** (attempt - 1)), 2.0))
        raise RuntimeError(f"AI request failed after retries: {last_exc}")

    @staticmethod
    def _coerce_float(v: Any) -> float:
        """Coerce numeric fields to non-negative floats; invalid/negative -> 0.0."""
        try:
            f = float(v)
            return f if f >= 0.0 else 0.0
        except Exception:
            return 0.0

    def _sanitize_payload(self, raw: Dict[str, Any], region: Optional[str], unit_period: str) -> Dict[str, Any]:
        """
        Map/clean fields to match ConsumptionData schema, applying defaults as needed.
        """
        # Accept both flat and nested { "data": { ... } }
        data = raw.get("data", raw) if isinstance(raw, dict) else {}
        if not isinstance(data, dict):
            data = {}

        out: Dict[str, Any] = {
            "car_km": self._coerce_float(data.get("car_km", 0)),
            "bus_km": self._coerce_float(data.get("bus_km", 0)),
            "train_km": self._coerce_float(data.get("train_km", 0)),
            "flight_hrs": self._coerce_float(data.get("flight_hrs", 0)),
            "electricity_kwh": self._coerce_float(data.get("electricity_kwh", 0)),
            "meat_kg": self._coerce_float(data.get("meat_kg", 0)),
            "region": (str(data.get("region")).strip().upper() if data.get("region") else (region or None)),
            "unit_period": (str(data.get("unit_period")).strip().lower() if data.get("unit_period") else unit_period),
        }
        return out

    async def extract_consumption(
        self,
        text: str,
        *,
        region: Optional[str] = None,
        unit_period: str = "weekly",
    ) -> ConsumptionData:
        """
        Extract structured ConsumptionData from unstructured text via the AI endpoint.
        """
        payload: Dict[str, Any] = {"text": text, "region": region, "unit_period": unit_period}
        raw = await self._post_json(self.base_url, payload)
        clean = self._sanitize_payload(raw, region=region, unit_period=unit_period)
        try:
            return ConsumptionData(**clean)
        except ValidationError:
            # Last-resort guard: enforce required numeric defaults
            fallback = {
                "car_km": clean.get("car_km", 0.0),
                "bus_km": clean.get("bus_km", 0.0),
                "train_km": clean.get("train_km", 0.0),
                "flight_hrs": clean.get("flight_hrs", 0.0),
                "electricity_kwh": clean.get("electricity_kwh", 0.0),
                "meat_kg": clean.get("meat_kg", 0.0),
                "region": clean.get("region"),
                "unit_period": clean.get("unit_period", unit_period),
            }
            return ConsumptionData(**fallback)

    async def extract_and_compute(
        self,
        text: str,
        compute_fn: Callable[[ConsumptionData], Any],
        *,
        region: Optional[str] = None,
        unit_period: str = "weekly",
    ) -> Any:
        """
        Convenience: extract ConsumptionData and immediately compute downstream result
        (e.g., utils.compute_carbon(payload)).
        """
        cd = await self.extract_consumption(text, region=region, unit_period=unit_period)
        return compute_fn(cd)


# Optional: quick manual run
if __name__ == "__main__":
    # Example usage:
    #   export AI_INGEST_URL="http://localhost:9000/ingest"
    #   python ai_client.py
    async def _demo():
        client = AIClient()
        try:
            cd = await client.extract_consumption(
                "I drive 100 km by car, 20 km by bus, and use about 180 kWh at home this week; little meat.",
                region="US",
                unit_period="weekly",
            )
            print("Extracted:", cd.model_dump())
        finally:
            await client.aclose()

    asyncio.run(_demo())
