"""
Production-grade unified auth service
Centralizes authentication logic with proper error handling
"""

import logging
from typing import Optional, Dict, Any
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from database_service import DatabaseService
from auth import User, UserInDB
from pydantic import BaseModel

logger = logging.getLogger(__name__)

class AuthResponse(BaseModel):
    """Standardized auth response format"""
    data: Dict[str, Any]
    status: int
    message: str
    success: bool

class UnifiedAuthService:
    """
    Production-grade auth service that ensures consistent behavior
    between /users/me/ and /api/auth/me endpoints
    """
    
    def __init__(self, session: AsyncSession):
        self.session = session
        self.db_service = DatabaseService(session)
    
    async def get_current_user_profile(self, email: str) -> User:
        """
        Get user profile with proper error handling
        Maps database errors to appropriate HTTP status codes
        """
        try:
            user = await self.db_service.get_user_by_email(email)
            if not user:
                # User not found in database - this should be 401, not 500
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="User not found",
                    headers={"WWW-Authenticate": "Bearer"}
                )
            
            return User(
                username=user.email,
                email=user.email,
                full_name=user.full_name,
                disabled=not user.is_active
            )
            
        except HTTPException:
            # Re-raise HTTP exceptions as-is
            raise
        except Exception as e:
            # Log unexpected errors but don't expose internal details
            logger.error(f"Database error getting user profile for {email}: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Internal server error"
            )
    
    def format_api_response(self, user: User) -> AuthResponse:
        """
        Format user data for /api/auth/me endpoint
        Ensures consistent response structure
        """
        return AuthResponse(
            data={
                "user": {
                    "id": user.username,
                    "name": user.full_name or user.username,
                    "email": user.email,
                    "username": user.username,
                    "full_name": user.full_name,
                    "disabled": user.disabled
                }
            },
            status=200,
            message="Profile retrieved successfully",
            success=True
        )

# Dependency factory for consistent auth service injection
async def get_auth_service(session: AsyncSession) -> UnifiedAuthService:
    """FastAPI dependency for auth service"""
    return UnifiedAuthService(session)
