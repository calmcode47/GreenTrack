"""
OpenTelemetry Distributed Tracing Configuration
Provides comprehensive observability for auth paths and DB interactions
"""

import os
import logging
from typing import Optional
from contextlib import asynccontextmanager

# OpenTelemetry imports
from opentelemetry import trace, baggage, context
from opentelemetry.exporter.jaeger.thrift import JaegerExporter
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.instrumentation.sqlalchemy import SQLAlchemyInstrumentor
from opentelemetry.instrumentation.requests import RequestsInstrumentor
from opentelemetry.instrumentation.logging import LoggingInstrumentor
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor, ConsoleSpanExporter
from opentelemetry.sdk.resources import Resource, SERVICE_NAME, SERVICE_VERSION
from opentelemetry.propagators.b3 import B3MultiFormat
from opentelemetry.propagators import set_global_textmap
from opentelemetry.trace.status import Status, StatusCode

logger = logging.getLogger(__name__)

class TracingConfig:
    """Production-grade tracing configuration"""
    
    def __init__(self):
        self.service_name = os.getenv("SERVICE_NAME", "greentrack-backend")
        self.service_version = os.getenv("SERVICE_VERSION", "1.0.0")
        self.environment = os.getenv("ENVIRONMENT", "development")
        self.jaeger_endpoint = os.getenv("JAEGER_ENDPOINT", "http://localhost:14268/api/traces")
        self.otlp_endpoint = os.getenv("OTLP_ENDPOINT", "http://localhost:4317")
        self.enable_console_export = os.getenv("TRACE_CONSOLE", "false").lower() == "true"
        
    def setup_tracing(self):
        """Initialize distributed tracing"""
        
        # Create resource with service information
        resource = Resource.create({
            SERVICE_NAME: self.service_name,
            SERVICE_VERSION: self.service_version,
            "environment": self.environment,
            "component": "auth-service"
        })
        
        # Set up tracer provider
        trace.set_tracer_provider(TracerProvider(resource=resource))
        tracer_provider = trace.get_tracer_provider()
        
        # Configure exporters
        exporters = []
        
        # Jaeger exporter for local development
        if self.environment == "development":
            try:
                jaeger_exporter = JaegerExporter(
                    agent_host_name="localhost",
                    agent_port=6831,
                )
                exporters.append(jaeger_exporter)
            except Exception as e:
                logger.warning(f"Failed to setup Jaeger exporter: {e}")
        
        # OTLP exporter for production
        try:
            otlp_exporter = OTLPSpanExporter(endpoint=self.otlp_endpoint)
            exporters.append(otlp_exporter)
        except Exception as e:
            logger.warning(f"Failed to setup OTLP exporter: {e}")
        
        # Console exporter for debugging
        if self.enable_console_export:
            exporters.append(ConsoleSpanExporter())
        
        # Add span processors
        for exporter in exporters:
            span_processor = BatchSpanProcessor(exporter)
            tracer_provider.add_span_processor(span_processor)
        
        # Set up propagators for distributed tracing
        set_global_textmap(B3MultiFormat())
        
        logger.info(f"Tracing initialized for {self.service_name} v{self.service_version}")
    
    def instrument_fastapi(self, app):
        """Instrument FastAPI application"""
        FastAPIInstrumentor.instrument_app(
            app,
            tracer_provider=trace.get_tracer_provider(),
            excluded_urls="/health,/metrics,/docs,/redoc"
        )
        
    def instrument_sqlalchemy(self, engine):
        """Instrument SQLAlchemy for database tracing"""
        SQLAlchemyInstrumentor().instrument(
            engine=engine,
            tracer_provider=trace.get_tracer_provider(),
            enable_commenter=True
        )
    
    def instrument_requests(self):
        """Instrument requests library"""
        RequestsInstrumentor().instrument(
            tracer_provider=trace.get_tracer_provider()
        )
    
    def instrument_logging(self):
        """Instrument logging with trace correlation"""
        LoggingInstrumentor().instrument(
            tracer_provider=trace.get_tracer_provider(),
            set_logging_format=True
        )

# Tracing decorators and utilities
def trace_auth_operation(operation_name: str):
    """Decorator for tracing authentication operations"""
    def decorator(func):
        async def wrapper(*args, **kwargs):
            tracer = trace.get_tracer(__name__)
            
            with tracer.start_as_current_span(
                f"auth.{operation_name}",
                attributes={
                    "auth.operation": operation_name,
                    "component": "authentication"
                }
            ) as span:
                try:
                    # Add correlation ID from request headers if available
                    correlation_id = kwargs.get('correlation_id')
                    if correlation_id:
                        span.set_attribute("correlation.id", correlation_id)
                    
                    result = await func(*args, **kwargs)
                    
                    # Add success attributes
                    span.set_attribute("auth.success", True)
                    if hasattr(result, 'email'):
                        span.set_attribute("user.email", result.email)
                    
                    span.set_status(Status(StatusCode.OK))
                    return result
                    
                except Exception as e:
                    # Record error details
                    span.set_attribute("auth.success", False)
                    span.set_attribute("error.type", type(e).__name__)
                    span.set_attribute("error.message", str(e))
                    span.set_status(Status(StatusCode.ERROR, str(e)))
                    raise
        
        return wrapper
    return decorator

def trace_database_operation(table_name: str, operation: str):
    """Decorator for tracing database operations"""
    def decorator(func):
        async def wrapper(*args, **kwargs):
            tracer = trace.get_tracer(__name__)
            
            with tracer.start_as_current_span(
                f"db.{operation}",
                attributes={
                    "db.table": table_name,
                    "db.operation": operation,
                    "component": "database"
                }
            ) as span:
                try:
                    result = await func(*args, **kwargs)
                    
                    # Add result metadata
                    if hasattr(result, '__len__'):
                        span.set_attribute("db.rows_affected", len(result))
                    
                    span.set_status(Status(StatusCode.OK))
                    return result
                    
                except Exception as e:
                    span.set_attribute("error.type", type(e).__name__)
                    span.set_attribute("error.message", str(e))
                    span.set_status(Status(StatusCode.ERROR, str(e)))
                    raise
        
        return wrapper
    return decorator

@asynccontextmanager
async def trace_request_context(request_id: str, user_id: Optional[str] = None):
    """Context manager for request-level tracing"""
    tracer = trace.get_tracer(__name__)
    
    with tracer.start_as_current_span(
        "request.processing",
        attributes={
            "request.id": request_id,
            "user.id": user_id or "anonymous"
        }
    ) as span:
        # Set baggage for cross-service correlation
        ctx = baggage.set_baggage("request.id", request_id)
        if user_id:
            ctx = baggage.set_baggage("user.id", user_id, context=ctx)
        
        token = context.attach(ctx)
        try:
            yield span
        finally:
            context.detach(token)

# Middleware for automatic request tracing
class TracingMiddleware:
    """FastAPI middleware for automatic request tracing"""
    
    def __init__(self, app):
        self.app = app
    
    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        
        # Extract correlation ID from headers
        headers = dict(scope.get("headers", []))
        correlation_id = headers.get(b"x-correlation-id", b"").decode()
        
        if not correlation_id:
            import uuid
            correlation_id = str(uuid.uuid4())
        
        # Start request span
        tracer = trace.get_tracer(__name__)
        
        with tracer.start_as_current_span(
            f"{scope['method']} {scope['path']}",
            attributes={
                "http.method": scope["method"],
                "http.url": scope["path"],
                "http.scheme": scope["scheme"],
                "correlation.id": correlation_id
            }
        ) as span:
            # Add correlation ID to response headers
            async def send_with_correlation(message):
                if message["type"] == "http.response.start":
                    headers = message.get("headers", [])
                    headers.append([b"x-correlation-id", correlation_id.encode()])
                    message["headers"] = headers
                await send(message)
            
            await self.app(scope, receive, send_with_correlation)

# Initialize tracing configuration
tracing_config = TracingConfig()

def setup_tracing(app, engine=None):
    """Setup complete tracing for the application"""
    tracing_config.setup_tracing()
    tracing_config.instrument_fastapi(app)
    tracing_config.instrument_requests()
    tracing_config.instrument_logging()
    
    if engine:
        tracing_config.instrument_sqlalchemy(engine)
    
    # Add tracing middleware
    app.add_middleware(TracingMiddleware)
    
    logger.info("Distributed tracing setup complete")
