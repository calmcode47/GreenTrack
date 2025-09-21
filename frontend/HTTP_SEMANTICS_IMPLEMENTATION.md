# HTTP Authentication Semantics & Tracing Implementation

## Overview

This document outlines the implementation of proper HTTP authentication semantics and distributed tracing in the GreenTrack backend, following RFC 7235, MDN standards, and OpenTelemetry best practices.

## HTTP Authentication Semantics

### ✅ 401 Unauthorized Implementation

**Standard Compliance**: RFC 7235 Section 3.1

- **When Used**: Requests lacking valid credentials
- **Required Header**: `WWW-Authenticate` header indicating authentication scheme
- **Implementation**: All unauthenticated requests return 401 with proper headers

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="GreenTrack API", charset="UTF-8"
X-Correlation-ID: 550e8400-e29b-41d4-a716-446655440000
Content-Type: application/json

{
  "detail": "Authentication required",
  "type": "authentication_required",
  "status": 401,
  "correlation_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

### ✅ 403 Forbidden Implementation

**Standard Compliance**: RFC 7235 Section 3.4

- **When Used**: Authenticated but unauthorized requests (e.g., disabled users)
- **No WWW-Authenticate Header**: User is already authenticated
- **Implementation**: Proper distinction from 401 errors

```http
HTTP/1.1 403 Forbidden
X-Correlation-ID: 550e8400-e29b-41d4-a716-446655440000
Content-Type: application/json

{
  "detail": "User account is disabled - contact administrator",
  "type": "insufficient_permissions",
  "status": 403,
  "correlation_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

### ✅ 500 Error Reservation

**Standard Compliance**: RFC 7231 Section 6.6.1

- **Reserved For**: Unexpected server faults requiring investigation
- **Never Used For**: Authentication failures, JWT errors, or expected validation errors
- **Implementation**: Comprehensive error handling prevents auth failures from becoming 500s

## Critical Authentication Error Handling

### JWT Error Handling
```python
try:
    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
except JWTError as jwt_error:
    # CRITICAL: JWT errors are authentication failures, not server errors
    # Never let these bubble up as 500s
    raise credentials_exception from jwt_error
```

### Database Error During Authentication
```python
try:
    user = await get_user_by_email(email=token_data.username, session=session)
except Exception as db_error:
    # Database errors during auth lookup should still return 401
    # Log the actual error but return auth failure to client
    logger.error(f"Database error during authentication: {str(db_error)}")
    raise credentials_exception from db_error
```

## OpenTelemetry Distributed Tracing

### ✅ Modern OTLP-Based Architecture

**OTLP Exporter**: Production-ready approach for all backends

```python
# Modern OTLP exporter - works with Jaeger, Zipkin, and other backends
provider = TracerProvider(resource=Resource.create({
    "service.name": "greentrack-backend",
    "service.version": "1.0.0",
    "environment": "production"
}))

otlp_exporter = OTLPSpanExporter(
    endpoint="http://localhost:4317",  # gRPC endpoint
    insecure=True  # For local development
)
provider.add_span_processor(BatchSpanProcessor(otlp_exporter))
```

**Benefits**:
- Single exporter works with all OTLP-compatible backends
- No deprecated dependencies (removed legacy Jaeger exporter)
- Future-proof and aligned with OpenTelemetry roadmap
- Jaeger natively supports OTLP (v1.47+)

### ✅ FastAPI Instrumentation

**Implementation**: Automatic span creation for incoming requests

```python
FastAPIInstrumentor.instrument_app(
    app,
    tracer_provider=trace.get_tracer_provider(),
    excluded_urls="/healthz,/readyz,/ping,/metrics,/docs,/redoc",
    request_hook=self._fastapi_request_hook,
    response_hook=self._fastapi_response_hook
)
```

**Features**:
- Automatic span creation for all HTTP requests
- Request/response hooks for additional context
- Authentication failure tracking
- Correlation ID propagation

### ✅ SQLAlchemy Instrumentation

**Implementation**: Database query tracing with SQLCommenter

```python
SQLAlchemyInstrumentor().instrument(
    engine=engine,
    tracer_provider=trace.get_tracer_provider(),
    enable_commenter=True,
    commenter_options={
        "opentelemetry_values": True,
        "db_driver": True,
        "db_framework": True
    }
)
```

**Features**:
- Automatic database query tracing
- SQLCommenter integration for query context
- Traceparent correlation in SQL comments
- End-to-end trace correlation

### ✅ Context Propagation

**Default Configuration**: W3C Trace Context and Baggage (Recommended)

```python
# W3C standards (default, equivalent to OTEL_PROPAGATORS="tracecontext,baggage")
from opentelemetry.propagate import set_global_textmap
from opentelemetry.propagators.composite import CompositePropagator
from opentelemetry.trace.propagation.tracecontext import TraceContextTextMapPropagator
from opentelemetry.baggage.propagation import W3CBaggagePropagator

set_global_textmap(CompositePropagator([
    TraceContextTextMapPropagator(),
    W3CBaggagePropagator()
]))
```

**B3 Compatibility**: Available when required

```python
# Optional B3 propagation for Zipkin/service mesh compatibility
from opentelemetry.propagators.b3 import B3MultiFormat
propagators.append(B3MultiFormat())
```

**Environment Configuration**:
```bash
# Default W3C propagation (recommended)
OTEL_PROPAGATORS=tracecontext,baggage

# B3 compatibility for service meshes
OTEL_PROPAGATORS=tracecontext,baggage,b3
ENABLE_B3_PROPAGATION=true

# OTLP endpoint configuration
OTLP_ENDPOINT=http://localhost:4317
OTLP_INSECURE=true
```

## Correlation ID Implementation

### ✅ Request Correlation

**Automatic Generation**: UUIDs for requests without correlation IDs
**Header Preservation**: Custom correlation IDs from clients are preserved
**Response Headers**: All responses include `X-Correlation-ID` header

```python
def get_correlation_id(request: Request) -> str:
    """Extract or generate correlation ID for request tracing"""
    correlation_id = request.headers.get("x-correlation-id")
    if not correlation_id:
        correlation_id = str(uuid.uuid4())
    return correlation_id
```

### ✅ Error Response Integration

All error responses include correlation IDs for debugging:

```json
{
  "detail": "Authentication required",
  "type": "authentication_required",
  "status": 401,
  "correlation_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

## Monitoring and Validation

### ✅ Synthetic Tests

**File**: `test_http_semantics.py`

**Validation Points**:
- Unauthenticated requests return 401 with WWW-Authenticate
- Invalid tokens return 401, never 500
- JWT errors are properly handled as authentication failures
- Database errors during auth return 401, not 500
- Disabled users return 403, not 401
- Correlation IDs are present in all error responses

### ✅ Test Execution

```bash
# Run comprehensive HTTP semantics validation
pytest test_http_semantics.py -v

# Quick validation
python test_http_semantics.py
```

## Configuration

### Required Dependencies

```txt
# OpenTelemetry - Modern OTLP-based stack
opentelemetry-api==1.36.0
opentelemetry-sdk==1.36.0
opentelemetry-exporter-otlp==1.36.0
opentelemetry-instrumentation-fastapi==0.57b0
opentelemetry-instrumentation-sqlalchemy==0.57b0
opentelemetry-instrumentation-requests==0.57b0
opentelemetry-instrumentation-logging==0.57b0
# Optional B3 propagator for service mesh compatibility
opentelemetry-propagator-b3==1.36.0
```

**Note**: Removed deprecated `opentelemetry-exporter-jaeger` - use OTLP exporter instead.

### Environment Variables

```bash
# Service identification
SERVICE_NAME=greentrack-backend
SERVICE_VERSION=1.0.0
ENVIRONMENT=production

# OTLP endpoint configuration
OTLP_ENDPOINT=http://localhost:4317
OTLP_INSECURE=true

# Propagation configuration (W3C by default)
OTEL_PROPAGATORS=tracecontext,baggage
ENABLE_B3_PROPAGATION=false

# Debug options
TRACE_CONSOLE=false
```

## Implementation Files

### Core Files Modified/Created

1. **`error_handlers.py`** - RFC 7235 compliant error handling
2. **`auth_fixed.py`** - Proper authentication semantics
3. **`tracing_config.py`** - OpenTelemetry instrumentation
4. **`requirements.txt`** - Updated dependencies
5. **`test_http_semantics.py`** - Validation tests
6. **`main.py`** - Updated to use fixed auth module

### Key Features Implemented

✅ **Authentication Semantics**
- 401 with WWW-Authenticate for unauthenticated requests
- 403 for authenticated but unauthorized requests
- 500 reserved for unexpected server faults only

✅ **Distributed Tracing**
- FastAPI automatic instrumentation
- SQLAlchemy query tracing with SQLCommenter
- W3C Trace Context and Baggage propagation
- B3 compatibility for service meshes

✅ **Error Correlation**
- Correlation IDs in all error responses
- Request tracing across service boundaries
- Comprehensive logging with trace context

✅ **Monitoring Validation**
- Synthetic tests for HTTP semantics
- Authentication failure validation
- Trace propagation verification

## Standards Compliance

- **RFC 7235**: HTTP Authentication Framework
- **RFC 7231**: HTTP/1.1 Semantics and Content
- **W3C Trace Context**: Distributed tracing propagation
- **OpenTelemetry**: Observability instrumentation standards
- **MDN Web Docs**: HTTP status code semantics

This implementation ensures that the GreenTrack backend follows industry-standard HTTP authentication semantics and provides comprehensive observability through distributed tracing.
