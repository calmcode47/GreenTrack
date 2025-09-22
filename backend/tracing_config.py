"""
OpenTelemetry Distributed Tracing Configuration
Production-ready OTLP-based tracing with graceful degradation
Uses modern OpenTelemetry APIs and avoids deprecated Jaeger exporter
"""

import os
import logging
from typing import Optional
from contextlib import asynccontextmanager

# Initialize logging before any tracing operations
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# OpenTelemetry core imports with graceful degradation
try:
    from opentelemetry import trace, baggage, context
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor, ConsoleSpanExporter
    from opentelemetry.sdk.resources import Resource, SERVICE_NAME, SERVICE_VERSION
    from opentelemetry.trace.status import Status, StatusCode
    OTEL_AVAILABLE = True
except ImportError as e:
    logger.warning(f"OpenTelemetry core not available: {e}")
    OTEL_AVAILABLE = False

# OTLP exporter - modern approach for all backends including Jaeger
try:
    from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
    OTLP_AVAILABLE = True
except ImportError:
    logger.warning("OTLP exporter not available")
    OTLP_AVAILABLE = False

# Propagation - correct API imports
try:
    from opentelemetry.propagate import set_global_textmap
    from opentelemetry.propagators.composite import CompositePropagator
    from opentelemetry.trace.propagation.tracecontext import TraceContextTextMapPropagator
    from opentelemetry.baggage.propagation import W3CBaggagePropagator
    PROPAGATION_AVAILABLE = True
except ImportError:
    logger.warning("Propagation APIs not available")
    PROPAGATION_AVAILABLE = False

# Optional B3 propagator for service mesh compatibility
try:
    from opentelemetry.propagators.b3 import B3MultiFormat, B3SingleFormat
    B3_AVAILABLE = True
except ImportError:
    B3_AVAILABLE = False

# Instrumentation modules with graceful degradation
try:
    from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
    FASTAPI_INSTRUMENTATION_AVAILABLE = True
except ImportError:
    FASTAPI_INSTRUMENTATION_AVAILABLE = False

try:
    from opentelemetry.instrumentation.sqlalchemy import SQLAlchemyInstrumentor
    SQLALCHEMY_INSTRUMENTATION_AVAILABLE = True
except ImportError:
    SQLALCHEMY_INSTRUMENTATION_AVAILABLE = False

try:
    from opentelemetry.instrumentation.requests import RequestsInstrumentor
    REQUESTS_INSTRUMENTATION_AVAILABLE = True
except ImportError:
    REQUESTS_INSTRUMENTATION_AVAILABLE = False

try:
    from opentelemetry.instrumentation.logging import LoggingInstrumentor
    LOGGING_INSTRUMENTATION_AVAILABLE = True
except ImportError:
    LOGGING_INSTRUMENTATION_AVAILABLE = False

class TracingConfig:
    """Production-grade OTLP-based tracing configuration"""
    
    def __init__(self):
        self.service_name = os.getenv("SERVICE_NAME", "greentrack-backend")
        self.service_version = os.getenv("SERVICE_VERSION", "1.0.0")
        self.environment = os.getenv("ENVIRONMENT", "development")
        
        # OTLP endpoint - works with Jaeger, Zipkin, and other OTLP-compatible backends
        self.otlp_endpoint = os.getenv("OTLP_ENDPOINT", "http://localhost:4317")
        self.otlp_insecure = os.getenv("OTLP_INSECURE", "true").lower() == "true"
        self.enable_console_export = os.getenv("TRACE_CONSOLE", "false").lower() == "true"
        
        # Propagation configuration - W3C by default per OpenTelemetry guidance
        self.propagators = os.getenv("OTEL_PROPAGATORS", "tracecontext,baggage").split(",")
        self.enable_b3_compat = os.getenv("ENABLE_B3_PROPAGATION", "false").lower() == "true"
        
    def setup_tracing(self):
        """Initialize OTLP-based distributed tracing with graceful degradation"""
        
        if not OTEL_AVAILABLE:
            logger.warning("OpenTelemetry core not available - tracing disabled")
            return
        
        try:
            # Create resource with service information
            resource = Resource.create({
                SERVICE_NAME: self.service_name,
                SERVICE_VERSION: self.service_version,
                "environment": self.environment,
                "component": "greentrack-auth"
            })
            
            # Set up tracer provider
            provider = TracerProvider(resource=resource)
            trace.set_tracer_provider(provider)
            
            # Configure OTLP exporter - modern approach for all backends
            exporters = []
            
            if OTLP_AVAILABLE:
                try:
                    # OTLP/gRPC exporter - works with Jaeger, Zipkin, and other backends
                    otlp_exporter = OTLPSpanExporter(
                        endpoint=self.otlp_endpoint,
                        insecure=self.otlp_insecure
                    )
                    exporters.append(otlp_exporter)
                    logger.info(f"OTLP exporter configured for {self.otlp_endpoint}")
                except Exception as e:
                    logger.warning(f"Failed to setup OTLP exporter: {e}")
            
            # Console exporter for debugging
            if self.enable_console_export:
                exporters.append(ConsoleSpanExporter())
                logger.info("Console exporter configured")
            
            # Add span processors
            for exporter in exporters:
                span_processor = BatchSpanProcessor(exporter)
                provider.add_span_processor(span_processor)
            
            if not exporters:
                logger.warning("No trace exporters available - traces will be dropped")
                return
            
            # Set up propagators for distributed tracing per OpenTelemetry standards
            if PROPAGATION_AVAILABLE:
                self._setup_propagators()
            
            logger.info(f"OpenTelemetry tracing configured with OTLP exporter for {self.service_name} v{self.service_version}")
            
        except ImportError as e:
            logger.warning(f"Tracing disabled (dependency missing): {e}")
        except Exception as e:
            logger.error(f"Failed to initialize tracing: {e}")
    
    def _setup_propagators(self):
        """Configure trace propagators with W3C defaults and optional B3 compatibility"""
        propagators = []
        
        # W3C Trace Context and Baggage (default, recommended)
        if "tracecontext" in self.propagators:
            propagators.append(TraceContextTextMapPropagator())
        if "baggage" in self.propagators:
            propagators.append(W3CBaggagePropagator())
            
        # B3 propagation for Zipkin/service mesh compatibility
        if B3_AVAILABLE and (self.enable_b3_compat or "b3" in self.propagators):
            propagators.append(B3MultiFormat())
            logger.info("B3 propagation enabled for service mesh compatibility")
        if B3_AVAILABLE and "b3single" in self.propagators:
            propagators.append(B3SingleFormat())
        
        # Use composite propagator to support multiple formats
        if propagators:
            set_global_textmap(CompositePropagator(propagators))
            logger.info(f"Propagators configured: {[type(p).__name__ for p in propagators]}")
        else:
            # Fallback to W3C standards (equivalent to OTEL_PROPAGATORS="tracecontext,baggage")
            set_global_textmap(CompositePropagator([
                TraceContextTextMapPropagator(),
                W3CBaggagePropagator()
            ]))
            logger.info("Default W3C propagators configured (tracecontext,baggage)")
    
    def instrument_fastapi(self, app):
        """Instrument FastAPI application with comprehensive tracing"""
        if not FASTAPI_INSTRUMENTATION_AVAILABLE:
            logger.warning("FastAPI instrumentation not available")
            return
            
        try:
            FastAPIInstrumentor.instrument_app(
                app,
                tracer_provider=trace.get_tracer_provider(),
                excluded_urls="/healthz,/readyz,/ping,/metrics,/docs,/redoc"
            )
        except Exception as e:
            logger.warning(f"FastAPI instrumentation failed: {e}")
            # Fallback to basic instrumentation
            try:
                FastAPIInstrumentor.instrument_app(app)
            except Exception as e2:
                logger.warning(f"Basic FastAPI instrumentation also failed: {e2}")
        logger.info("FastAPI instrumentation configured")
    
    def _fastapi_request_hook(self, span, scope):
        """Hook to capture additional request context"""
        if span and span.is_recording():
            # Add correlation ID from headers
            headers = dict(scope.get("headers", []))
            correlation_id = headers.get(b"x-correlation-id", b"").decode()
            if correlation_id:
                span.set_attribute("correlation.id", correlation_id)
            
            # Add user agent for debugging
            user_agent = headers.get(b"user-agent", b"").decode()
            if user_agent:
                span.set_attribute("http.user_agent", user_agent)
    
    def _fastapi_response_hook(self, span, scope, response_dict):
        """Hook to capture response context"""
        if span and span.is_recording():
            status_code = response_dict.get("status_code", 0)
            span.set_attribute("http.response.status_code", status_code)
            
            # Mark authentication failures appropriately
            if status_code == 401:
                span.set_attribute("auth.failure", "unauthenticated")
            elif status_code == 403:
                span.set_attribute("auth.failure", "unauthorized")
        
    def instrument_sqlalchemy(self, engine):
        """Instrument SQLAlchemy for database tracing with SQLCommenter"""
        if not SQLALCHEMY_INSTRUMENTATION_AVAILABLE:
            logger.warning("SQLAlchemy instrumentation not available")
            return
            
        SQLAlchemyInstrumentor().instrument(
            engine=engine,
            tracer_provider=trace.get_tracer_provider(),
            # Enable SQLCommenter to add trace context to SQL queries
            enable_commenter=True,
            # Add traceparent for end-to-end correlation
            commenter_options={
                "opentelemetry_values": True,
                "db_driver": True,
                "db_framework": True
            }
        )
        logger.info("SQLAlchemy instrumentation configured")
    
    def instrument_requests(self):
        """Instrument requests library"""
        if not REQUESTS_INSTRUMENTATION_AVAILABLE:
            logger.warning("Requests instrumentation not available")
            return
            
        RequestsInstrumentor().instrument(
            tracer_provider=trace.get_tracer_provider()
        )
        logger.info("Requests instrumentation configured")
    
    def instrument_logging(self):
        """Instrument logging with trace correlation"""
        if not LOGGING_INSTRUMENTATION_AVAILABLE:
            logger.warning("Logging instrumentation not available")
            return
            
        LoggingInstrumentor().instrument(
            tracer_provider=trace.get_tracer_provider(),
            set_logging_format=True
        )
        logger.info("Logging instrumentation configured")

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
    """Setup complete OTLP-based tracing for the application with graceful degradation"""
    if not OTEL_AVAILABLE:
        logger.warning("OpenTelemetry not available - skipping tracing setup")
        return
    
    try:
        # Initialize core tracing
        tracing_config.setup_tracing()
        
        # Instrument application components
        tracing_config.instrument_fastapi(app)
        tracing_config.instrument_requests()
        tracing_config.instrument_logging()
        
        if engine:
            tracing_config.instrument_sqlalchemy(engine)
        
        # Add tracing middleware only if available
        try:
            app.add_middleware(TracingMiddleware)
            logger.info("Tracing middleware added")
        except Exception as e:
            logger.warning(f"Failed to add tracing middleware: {e}")
        
        logger.info("Distributed tracing setup complete with OTLP exporter")
        
    except ImportError as e:
        logger.warning(f"Tracing disabled (dependency missing): {e}")
    except Exception as e:
        logger.error(f"Failed to setup tracing: {e}")
