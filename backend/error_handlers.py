"""
Production-grade error handling for FastAPI
Ensures proper HTTP status codes for auth errors
"""

import logging
from fastapi import Request, HTTPException, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from jose import JWTError
from sqlalchemy.exc import SQLAlchemyError

logger = logging.getLogger(__name__)

async def auth_exception_handler(request: Request, exc: HTTPException):
    """
    Handle authentication and authorization exceptions
    Ensures proper WWW-Authenticate headers and consistent error format
    """
    if exc.status_code == status.HTTP_401_UNAUTHORIZED:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "detail": exc.detail,
                "type": "authentication_required",
                "status": exc.status_code
            },
            headers={"WWW-Authenticate": "Bearer"}
        )
    elif exc.status_code == status.HTTP_403_FORBIDDEN:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "detail": exc.detail,
                "type": "insufficient_permissions",
                "status": exc.status_code
            }
        )
    else:
        # For other HTTP exceptions, use default handling
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "detail": exc.detail,
                "status": exc.status_code
            }
        )

async def jwt_exception_handler(request: Request, exc: JWTError):
    """
    Handle JWT-specific errors and map them to 401
    Never let JWT errors bubble up as 500s
    """
    logger.warning(f"JWT error on {request.url}: {str(exc)}")
    return JSONResponse(
        status_code=status.HTTP_401_UNAUTHORIZED,
        content={
            "detail": "Invalid or expired token",
            "type": "token_invalid",
            "status": 401
        },
        headers={"WWW-Authenticate": "Bearer"}
    )

async def database_exception_handler(request: Request, exc: SQLAlchemyError):
    """
    Handle database errors gracefully
    Log details but don't expose internal information
    """
    logger.error(f"Database error on {request.url}: {str(exc)}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Internal server error",
            "type": "database_error",
            "status": 500
        }
    )

async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Handle request validation errors
    Return 400 with detailed field errors
    """
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "detail": "Validation error",
            "type": "validation_error",
            "errors": exc.errors(),
            "status": 400
        }
    )

async def general_exception_handler(request: Request, exc: Exception):
    """
    Catch-all exception handler for unexpected errors
    Ensures no unhandled exceptions leak as HTML error pages
    """
    logger.exception(f"Unhandled exception on {request.url}: {str(exc)}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Internal server error",
            "type": "unexpected_error",
            "status": 500
        }
    )
