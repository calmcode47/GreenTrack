#!/usr/bin/env python3
# ai_client.py
# Python 3.13+, unified AI client for OpenAI Responses API, Anthropic Messages API, and Google Gemini.

from __future__ import annotations

import os
import json
import asyncio
from enum import Enum
from typing import AsyncGenerator, Optional, Any, Dict

import anyio
from pydantic import BaseModel, Field, ValidationError

# Provider SDKs (install on demand):
#   pip install openai anthropic google-generativeai tenacity opentelemetry-sdk opentelemetry-instrumentation-httpx
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential_jitter,
    retry_if_exception_type,
)

# OpenTelemetry is optional; spans are no-ops if not configured
try:
    from opentelemetry import trace
except Exception:  # pragma: no cover
    class _DummyTracer:
        def get_tracer(self, *_args, **_kwargs):
            class _NoopTracer:
                def start_as_current_span(self, *_a, **_k):
                    class _NoopSpan:
                        def __enter__(self): return self
                        def __exit__(self, *exc): return False
                        def set_attribute(self, *_a, **_k): pass
                    return _NoopSpan()
            return _NoopTracer()
    trace = _DummyTracer()  # type: ignore


# Lazy imports so projects can choose providers selectively.
def _lazy_openai():
    from openai import AsyncOpenAI  # modern SDK (responses API)
    return AsyncOpenAI

def _lazy_anthropic():
    from anthropic import AsyncAnthropic
    return AsyncAnthropic

def _lazy_gemini():
    import google.generativeai as genai
    return genai


class Provider(str, Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GEMINI = "gemini"


class AIClientConfig(BaseModel):
    provider: Provider = Field(default=Provider.OPENAI)
    # Model names can be overridden per provider
    model: Optional[str] = None

    # API keys via env by default
    openai_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("OPENAI_API_KEY"))
    anthropic_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("ANTHROPIC_API_KEY"))
    gemini_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"))

    # Optional: base URLs for proxies/private gateways
    openai_base_url: Optional[str] = Field(default_factory=lambda: os.getenv("OPENAI_BASE_URL"))

    # Runtime settings
    timeout_s: float = 60.0
    max_retries: int = 5
    # jittered exponential: initial ~0.2s up to ~8s; tuned for cloud APIs
    retry_initial: float = 0.2
    retry_max: float = 8.0

    # Concurrency limiter (per instance)
    max_concurrency: int = 5

    # Tracing
    service_name: str = "ai-client"

    # JSON/schema output request (provider support varies)
    response_schema: Optional[Dict[str, Any]] = None  # JSON Schema dict
    force_json: bool = False  # try to coerce model to JSON mode when supported


class AIClient:
    def __init__(self, cfg: AIClientConfig):
        self.cfg = cfg
        self._sem = asyncio.Semaphore(cfg.max_concurrency)
        self._tracer = trace.get_tracer(cfg.service_name)

        # Initialize provider clients lazily
        self._openai = None
        self._anthropic = None
        self._gemini_ready = False

    # --------- Public API ---------

    async def acomplete(
        self,
        prompt: str,
        system: Optional[str] = None,
        stream: bool = False,
        temperature: float = 0.2,
        extra: Optional[Dict[str, Any]] = None,
    ) -> str:
        """
        Single-shot completion; returns full text (non-stream) or raises if stream=True.
        """
        if stream:
            raise ValueError("Use astream(...) for streaming responses.")
        async with self._sem:
            with self._tracer.start_as_current_span("ai.complete") as span:
                span.set_attribute("provider", self.cfg.provider.value)
                span.set_attribute("model", (self.cfg.model or "auto"))
                if self.cfg.provider is Provider.OPENAI:
                    return await self._complete_openai(prompt, system, temperature, extra)
                if self.cfg.provider is Provider.ANTHROPIC:
                    return await self._complete_anthropic(prompt, system, temperature, extra)
                if self.cfg.provider is Provider.GEMINI:
                    return await self._complete_gemini(prompt, system, temperature, extra)
                raise ValueError("Unsupported provider")

    async def astream(
        self,
        prompt: str,
        system: Optional[str] = None,
        temperature: float = 0.2,
        extra: Optional[Dict[str, Any]] = None,
    ) -> AsyncGenerator[str, None]:
        """
        Streaming completion; yields text chunks.
        """
        async with self._sem:
            with self._tracer.start_as_current_span("ai.stream") as span:
                span.set_attribute("provider", self.cfg.provider.value)
                span.set_attribute("model", (self.cfg.model or "auto"))
                if self.cfg.provider is Provider.OPENAI:
                    async for chunk in self._stream_openai(prompt, system, temperature, extra):
                        yield chunk
                    return
                if self.cfg.provider is Provider.ANTHROPIC:
                    async for chunk in self._stream_anthropic(prompt, system, temperature, extra):
                        yield chunk
                    return
                if self.cfg.provider is Provider.GEMINI:
                    async for chunk in self._stream_gemini(prompt, system, temperature, extra):
                        yield chunk
                    return
                raise ValueError("Unsupported provider")

    # --------- OpenAI (Responses API) ---------

    def _ensure_openai(self):
        if self._openai is None:
            AsyncOpenAI = _lazy_openai()
            self._openai = AsyncOpenAI(
                api_key=self.cfg.openai_api_key,
                base_url=self.cfg.openai_base_url or None,
                timeout=self.cfg.timeout_s,
            )
        return self._openai

    @retry(
        wait=wait_exponential_jitter(initial=0.2, max=8.0),
        stop=stop_after_attempt(5),
        retry=retry_if_exception_type(Exception),
        reraise=True,
    )
    async def _complete_openai(
        self, prompt: str, system: Optional[str], temperature: float, extra: Optional[Dict[str, Any]]
    ) -> str:
        client = self._ensure_openai()
        model = self.cfg.model or "o3"  # example modern reasoning model; override via config
        payload: Dict[str, Any] = {
            "model": model,
            "input": prompt if system is None else [{"role": "system", "content": system}, {"role": "user", "content": prompt}],
            "temperature": temperature,
        }
        # Optional: JSON/Schema output where supported by Responses API
        if self.cfg.response_schema or self.cfg.force_json:
            # The SDK exposes response_format / json_schema patterns; keep generic for forward-compat
            payload["response_format"] = {"type": "json_object"}
            if self.cfg.response_schema:
                payload["response_format"] = {"type": "json_schema", "json_schema": self.cfg.response_schema}
        if extra:
            payload.update(extra)

        # Non-streaming create
        rsp = await client.responses.create(**payload)
        # Helper property available in Responses API SDKs
        text = getattr(rsp, "output_text", None)
        if text is not None:
            return text
        # Fallback: assemble text parts
        return _collapse_openai_output(rsp)

    @retry(
        wait=wait_exponential_jitter(initial=0.2, max=8.0),
        stop=stop_after_attempt(5),
        retry=retry_if_exception_type(Exception),
        reraise=True,
    )
    async def _stream_openai(
        self, prompt: str, system: Optional[str], temperature: float, extra: Optional[Dict[str, Any]]
    ) -> AsyncGenerator[str, None]:
        client = self._ensure_openai()
        model = self.cfg.model or "o3"
        payload: Dict[str, Any] = {
            "model": model,
            "input": prompt if system is None else [{"role": "system", "content": system}, {"role": "user", "content": prompt}],
            "temperature": temperature,
            "stream": True,
        }
        if self.cfg.response_schema or self.cfg.force_json:
            payload["response_format"] = {"type": "json_object"}
            if self.cfg.response_schema:
                payload["response_format"] = {"type": "json_schema", "json_schema": self.cfg.response_schema}
        if extra:
            payload.update(extra)

        # Streaming via context manager (events yield deltas)
        # SDK example pattern: with client.responses.stream(...) as stream: for event in stream: ...
        async with client.responses.stream(**payload) as stream:
            async for event in stream:
                # Known event names include response.output_text.delta, response.error, etc.
                name = getattr(event, "event", None) or getattr(event, "type", None)
                if name and "output_text.delta" in name:
                    data = getattr(event, "data", None)
                    if isinstance(data, str):
                        yield data
                # Some SDKs expose convenience: stream.text_deltas()
                if hasattr(stream, "text_deltas"):
                    async for delta in stream.text_deltas():
                        yield delta
                    break

    # --------- Anthropic (Messages API) ---------

    def _ensure_anthropic(self):
        if self._anthropic is None:
            AsyncAnthropic = _lazy_anthropic()
            self._anthropic = AsyncAnthropic(api_key=self.cfg.anthropic_api_key, timeout=self.cfg.timeout_s)
        return self._anthropic

    @retry(
        wait=wait_exponential_jitter(initial=0.2, max=8.0),
        stop=stop_after_attempt(5),
        retry=retry_if_exception_type(Exception),
        reraise=True,
    )
    async def _complete_anthropic(
        self, prompt: str, system: Optional[str], temperature: float, extra: Optional[Dict[str, Any]]
    ) -> str:
        client = self._ensure_anthropic()
        model = self.cfg.model or "claude-3-5-sonnet-20240620"
        messages = [{"role": "user", "content": prompt}]
        params: Dict[str, Any] = dict(
            model=model,
            messages=messages,
            max_tokens=2048,
            temperature=temperature,
        )
        if system:
            params["system"] = system
        if extra:
            params.update(extra)
        rsp = await client.messages.create(**params)
        return _collapse_anthropic_output(rsp)

    @retry(
        wait=wait_exponential_jitter(initial=0.2, max=8.0),
        stop=stop_after_attempt(5),
        retry=retry_if_exception_type(Exception),
        reraise=True,
    )
    async def _stream_anthropic(
        self, prompt: str, system: Optional[str], temperature: float, extra: Optional[Dict[str, Any]]
    ) -> AsyncGenerator[str, None]:
        client = self._ensure_anthropic()
        model = self.cfg.model or "claude-3-5-sonnet-20240620"
        messages = [{"role": "user", "content": prompt}]
        params: Dict[str, Any] = dict(
            model=model,
            messages=messages,
            max_tokens=2048,
            temperature=temperature,
            stream=True,
        )
        if system:
            params["system"] = system
        if extra:
            params.update(extra)

        # The Anthropic async client supports streaming via async iterator
        async with await client.messages.stream(**params) as stream:
            async for event in stream:
                # Text deltas appear as content_block_delta events with "text"
                if getattr(event, "type", "") == "content_block_delta":
                    delta = getattr(event, "delta", None)
                    if isinstance(delta, dict) and "text" in delta:
                        yield delta["text"]

    # --------- Google Gemini ---------

    def _ensure_gemini(self):
        if not self._gemini_ready:
            genai = _lazy_gemini()
            api_key = self.cfg.gemini_api_key
            if api_key:
                genai.configure(api_key=api_key)
            self._gemini_ready = True
        return _lazy_gemini()

    def _gemini_model_name(self) -> str:
        # Let callers override; otherwise pick a current general model name
        return self.cfg.model or "gemini-1.5-pro"

    @retry(
        wait=wait_exponential_jitter(initial=0.2, max=8.0),
        stop=stop_after_attempt(5),
        retry=retry_if_exception_type(Exception),
        reraise=True,
    )
    async def _complete_gemini(
        self, prompt: str, system: Optional[str], temperature: float, extra: Optional[Dict[str, Any]]
    ) -> str:
        genai = self._ensure_gemini()
        model = genai.GenerativeModel(self._gemini_model_name())
        gen_kwargs: Dict[str, Any] = {"contents": prompt}
        safety = extra.get("safety_settings") if extra else None
        cfg = extra.get("generation_config") if extra else None
        if system:
            # Gemini supports system-style instructions via system_instruction
            model = genai.GenerativeModel(self._gemini_model_name(), system_instruction=system)
        if cfg:
            model = genai.GenerativeModel(self._gemini_model_name(), generation_config=cfg, system_instruction=system or None)
        # Structured output is model/SDK specific; keep text default here
        resp = await anyio.to_thread.run_sync(lambda: model.generate_content(**gen_kwargs))
        return getattr(resp, "text", "") or ""

    @retry(
        wait=wait_exponential_jitter(initial=0.2, max=8.0),
        stop=stop_after_attempt(5),
        retry=retry_if_exception_type(Exception),
        reraise=True,
    )
    async def _stream_gemini(
        self, prompt: str, system: Optional[str], temperature: float, extra: Optional[Dict[str, Any]]
    ) -> AsyncGenerator[str, None]:
        genai = self._ensure_gemini()
        model = genai.GenerativeModel(self._gemini_model_name())
        if system:
            model = genai.GenerativeModel(self._gemini_model_name(), system_instruction=system)
        # google-generativeai streams synchronously; adapt with threads
        def _gen():
            stream = model.generate_content(prompt, stream=True)
            for event in stream:
                txt = getattr(event, "text", None)
                if txt:
                    yield txt

        async for chunk in anyio.to_thread.run_sync_iterator(_gen):
            yield chunk


# --------- Helpers ---------

def _collapse_openai_output(rsp: Any) -> str:
    # Try to gather text across items
    # Responses API often has .output or .output_text helpers; this is a fallback.
    try:
        if hasattr(rsp, "output") and isinstance(rsp.output, list):
            parts: list[str] = []
            for item in rsp.output:
                if isinstance(item, dict):
                    if item.get("type") == "output_text" and "text" in item:
                        parts.append(item["text"])
                else:
                    # SDK structured item with .type/.text
                    t = getattr(item, "type", None)
                    txt = getattr(item, "text", None)
                    if t and "output_text" in t and txt:
                        parts.append(txt)
            return "".join(parts)
    except Exception:
        pass
    # final resort: stringify
    return str(rsp)


def _collapse_anthropic_output(rsp: Any) -> str:
    # Anthropic messages.create returns an object with .content (list of blocks)
    try:
        blocks = getattr(rsp, "content", None)
        if isinstance(blocks, list):
            parts: list[str] = []
            for b in blocks:
                if isinstance(b, dict) and b.get("type") == "text" and "text" in b:
                    parts.append(b["text"])
                else:
                    txt = getattr(b, "text", None)
                    if txt:
                        parts.append(txt)
            return "".join(parts)
    except Exception:
        pass
    return str(rsp)


# Example quick manual test (uncomment to run)
# async def _t():
#     cfg = AIClientConfig(provider=Provider.OPENAI, model="o3")
#     client = AIClient(cfg)
#     print(await client.acomplete("Say hello in one short sentence."))
# if __name__ == "__main__":
#     asyncio.run(_t())
