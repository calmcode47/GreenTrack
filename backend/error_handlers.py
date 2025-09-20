"""
Production-grade error handling for FastAPI
Implements proper HTTP authentication semantics per RFC 7235 and MDN standards:
- 401 for unauthenticated requests with WWW-Authenticate header
- 403 for authenticated but unauthorized requests  
- 500 reserved for unexpected server faults only
- Correlation IDs for debugging server errors
"""

import logging
import uuid
from typing import Optional
from fastapi import Request, HTTPException, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from jose import JWTError
from sqlalchemy.exc import SQLAlchemyError

logger = logging.getLogger(__name__)

def get_correlation_id(request: Request) -> str:
    """Extract or generate correlation ID for request tracing"""
    correlation_id = request.headers.get("x-correlation-id")
    if not correlation_id:
        correlation_id = str(uuid.uuid4())
    return correlation_id

async def auth_exception_handler(request: Request, exc: HTTPException):
    """
    Handle authentication and authorization exceptions per RFC 7235
    - 401: Unauthenticated requests with WWW-Authenticate header indicating Bearer scheme
    - 403: Authenticated but unauthorized requests (no WWW-Authenticate header)
    - Correlation IDs included for debugging
    """
    correlation_id = get_correlation_id(request)
    
    if exc.status_code == status.HTTP_401_UNAUTHORIZED:
        # RFC 7235: 401 responses MUST include WWW-Authenticate header
        logger.warning(f"Authentication required for {request.url} [correlation_id={correlation_id}]")
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "detail": exc.detail or "Authentication required",
                "type": "authentication_required", 
                "status": exc.status_code,
                "correlation_id": correlation_id
            },
            headers={
                "WWW-Authenticate": "Bearer realm=\"GreenTrack API\", charset=\"UTF-8\"",
                "X-Correlation-ID": correlation_id
            }
        )
    elif exc.status_code == status.HTTP_403_FORBIDDEN:
        # RFC 7235: 403 indicates authenticated but insufficient permissions
        logger.warning(f"Insufficient permissions for {request.url} [correlation_id={correlation_id}]")
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "detail": exc.detail or "Insufficient permissions",
                "type": "insufficient_permissions",
                "status": exc.status_code,
                "correlation_id": correlation_id
            },
            headers={"X-Correlation-ID": correlation_id}
        )
    else:
        # For other HTTP exceptions, use default handling with correlation ID
        logger.info(f"HTTP {exc.status_code} for {request.url} [correlation_id={correlation_id}]")
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "detail": exc.detail,
                "status": exc.status_code,
                "correlation_id": correlation_id
            },
            headers={"X-Correlation-ID": correlation_id}
        )

async def jwt_exception_handler(request: Request, exc: JWTError):
    """
    Handle JWT-specific errors and map them to 401 per RFC 7235
    CRITICAL: Never let JWT errors bubble up as 500s - they are authentication failures
    """
    correlation_id = get_correlation_id(request)
    logger.warning(f"JWT authentication failed for {request.url}: {str(exc)} [correlation_id={correlation_id}]")
    
    return JSONResponse(
        status_code=status.HTTP_401_UNAUTHORIZED,
        content={
            "detail": "Invalid or expired authentication token",
            "type": "token_invalid",
            "status": 401,
            "correlation_id": correlation_id
        },
        headers={
            "WWW-Authenticate": "Bearer realm=\"GreenTrack API\", error=\"invalid_token\"",
            "X-Correlation-ID": correlation_id
        }
    )

async def database_exception_handler(request: Request, exc: SQLAlchemyError):
    """
    Handle database errors gracefully - these are legitimate 500 errors
    Log details with correlation ID but don't expose internal information to clients
    """
    correlation_id = get_correlation_id(request)
    logger.error(f"Database error on {request.url}: {str(exc)} [correlation_id={correlation_id}]")
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Internal server error - please contact support if this persists",
            "type": "database_error",
            "status": 500,
            "correlation_id": correlation_id
        },
        headers={"X-Correlation-ID": correlation_id}
    )

async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Handle request validation errors - client-side issues, not server faults
    Return 400 with detailed field errors and correlation ID
    """
    correlation_id = get_correlation_id(request)
    logger.info(f"Validation error on {request.url}: {exc.errors()} [correlation_id={correlation_id}]")
    
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "detail": "Request validation failed",
            "type": "validation_error", 
            "errors": exc.errors(),
            "status": 400,
            "correlation_id": correlation_id
        },
        headers={"X-Correlation-ID": correlation_id}
    )

async def general_exception_handler(request: Request, exc: Exception):
    """
    Catch-all exception handler for unexpected server errors
    These are legitimate 500 errors requiring server-side investigation
    Include correlation ID for debugging and never expose internal details
    """
    correlation_id = get_correlation_id(request)
    logger.exception(f"Unhandled server exception on {request.url}: {str(exc)} [correlation_id={correlation_id}]")
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "An unexpected server error occurred - please contact support",
            "type": "unexpected_error",
            "status": 500,
            "correlation_id": correlation_id
        },
        headers={"X-Correlation-ID": correlation_id}
    )
