# utils.py
# Python 3.13+. Logging (JSON), OpenTelemetry tracing init (OTLP), asyncio timeout & concurrency, chunking, SSE formatting.

from __future__ import annotations

import asyncio
import json
import logging
import logging.config
from dataclasses import dataclass
from typing import Any, AsyncIterator, Callable, Iterable, Iterator, Optional, Sequence, TypeVar

# ----------------------------
# JSON logging
# ----------------------------

class JSONFormatter(logging.Formatter):
    """
    Minimal JSON log formatter for structured logs on stdout.
    """
    def format(self, record: logging.LogRecord) -> str:
        data = {
            "level": record.levelname,
            "time": self.formatTime(record, datefmt="%Y-%m-%dT%H:%M:%S%z"),
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info:
            data["exc_info"] = self.formatException(record.exc_info)
        # Include extra attrs if present
        for k, v in record.__dict__.items():
            if k not in ("levelname", "name", "msg", "args", "exc_info", "exc_text",
                         "stack_info", "lineno", "pathname", "filename", "module",
                         "funcName", "created", "msecs", "relativeCreated", "thread",
                         "threadName", "processName", "process", "time", "logger", "message"):
                try:
                    json.dumps(v)  # ensure JSON-serializable
                    data[k] = v
                except Exception:
                    data[k] = str(v)
        return json.dumps(data, separators=(",", ":"), ensure_ascii=False)

def setup_logging(json_logs: bool = True, level: str = "INFO") -> None:
    """
    Configure root logging with dictConfig and an optional JSON formatter.
    """
    handler_class = "logging.StreamHandler"
    formatter_name = "json" if json_logs else "plain"
    config = {
        "version": 1,
        "disable_existing_loggers": False,
        "formatters": {
            "plain": {"format": "%(asctime)s %(levelname)s %(name)s: %(message)s"},
            "json": {"()": JSONFormatter},
        },
        "handlers": {
            "console": {
                "class": handler_class,
                "formatter": formatter_name,
                "level": level,
                "stream": "ext://sys.stdout",
            }
        },
        "root": {"handlers": ["console"], "level": level},
    }
    logging.config.dictConfig(config)

# ----------------------------
# OpenTelemetry tracing (OTLP)
# ----------------------------

@dataclass
class TracingConfig:
    service_name: str = "backend-service"
    service_namespace: Optional[str] = None
    service_instance_id: Optional[str] = None
    # OTLP endpoint/envs: OTEL_EXPORTER_OTLP_ENDPOINT/OTEL_EXPORTER_OTLP_TRACES_ENDPOINT usually suffice
    # Headers can be configured via OTEL_EXPORTER_* envs; see OTel docs.

def init_tracing(cfg: TracingConfig) -> None:
    """
    Initialize OpenTelemetry tracing with OTLP exporter and resource attributes.
    No-op if OpenTelemetry packages are not installed.
    """
    try:
        from opentelemetry import trace
        from opentelemetry.sdk.resources import Resource
        from opentelemetry.sdk.trace import TracerProvider
        from opentelemetry.sdk.trace.export import BatchSpanProcessor
        # Prefer HTTP or gRPC exporter via opentelemetry-exporter-otlp package
        from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
    except Exception:
        # OTel not installed; safely skip
        return

    attrs = {"service.name": cfg.service_name}
    if cfg.service_namespace:
        attrs["service.namespace"] = cfg.service_namespace
    if cfg.service_instance_id:
        attrs["service.instance.id"] = cfg.service_instance_id
    resource = Resource.create(attrs)

    provider = TracerProvider(resource=resource)
    exporter = OTLPSpanExporter()  # configured via OTEL_EXPORTER_* env vars
    processor = BatchSpanProcessor(exporter)
    provider.add_span_processor(processor)
    trace.set_tracer_provider(provider)

# ----------------------------
# Async helpers (timeouts, concurrency)
# ----------------------------

T = TypeVar("T")

def async_timeout(seconds: float) -> Callable[[Callable[..., Any]], Callable[..., Any]]:
    """
    Decorator that enforces a timeout on an async function using asyncio.timeout.
    """
    def decorator(fn: Callable[..., Any]) -> Callable[..., Any]:
        async def wrapper(*args, **kwargs):
            # asyncio.timeout cancels the task on expiration (Python 3.11+)
            async with asyncio.timeout(seconds):
                return await fn(*args, **kwargs)
        return wrapper
    return decorator

class AsyncLimiter:
    """
    Concurrency limiter using an asyncio.Semaphore.
    Usage:
        limiter = AsyncLimiter(5)
        async with limiter:
            await work()
    """
    def __init__(self, max_concurrency: int) -> None:
        self._sem = asyncio.Semaphore(max_concurrency)

    async def __aenter__(self) -> "AsyncLimiter":
        await self._sem.acquire()
        return self

    async def __aexit__(self, exc_type, exc, tb) -> None:
        self._sem.release()

# ----------------------------
# Collections utilities
# ----------------------------

def chunked(iterable: Iterable[T], size: int) -> Iterator[list[T]]:
    """
    Yield lists of at most 'size' items from 'iterable'.
    """
    if size <= 0:
        raise ValueError("size must be > 0")
    chunk: list[T] = []
    for item in iterable:
        chunk.append(item)
        if len(chunk) >= size:
            yield chunk
            chunk = []
    if chunk:
        yield chunk

# ----------------------------
# SSE helpers
# ----------------------------

def sse_event(data: str, event: Optional[str] = None, id: Optional[str] = None, retry_ms: Optional[int] = None) -> str:
    """
    Format a Server-Sent Event line block:
      event: <event>\n
      id: <id>\n
      retry: <retry_ms>\n
      data: <data>\n
      \n
    """
    lines = []
    if event:
        lines.append(f"event: {event}")
    if id:
        lines.append(f"id: {id}")
    if retry_ms is not None:
        lines.append(f"retry: {retry_ms}")
    for ln in data.splitlines() or [""]:
        lines.append(f"data: {ln}")
    lines.append("")  # terminate with blank line
    return "\n".join(lines)
