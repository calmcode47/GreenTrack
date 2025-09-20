"""
Production-grade unified auth service
Centralizes user authentication and profile retrieval
"""

from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from database_service import DatabaseService
from auth import UserInDB, User
import logging

logger = logging.getLogger(__name__)

class AuthService:
    """Unified authentication service with proper error handling"""
    
    def __init__(self, session: AsyncSession):
        self.session = session
        self.db_service = DatabaseService(session)
    
    async def get_user_profile(self, email: str) -> Optional[User]:
        """
        Get user profile with proper error handling
        Returns None if user not found, raises HTTPException for other errors
        """
        try:
            user = await self.db_service.get_user_by_email(email)
            if not user:
                return None
            
            return User(
                username=user.email,
                email=user.email,
                full_name=user.full_name,
                disabled=not user.is_active
            )
        except Exception as e:
            logger.error(f"Database error getting user profile for {email}: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Internal server error retrieving user profile"
            )
    
    async def get_user_for_auth(self, email: str) -> Optional[UserInDB]:
        """
        Get user for authentication with proper error handling
        """
        try:
            user = await self.db_service.get_user_by_email(email)
            if not user:
                return None
            
            return UserInDB(
                username=user.email,
                email=user.email,
                full_name=user.full_name,
                disabled=not user.is_active,
                hashed_password=user.hashed_password
            )
        except Exception as e:
            logger.error(f"Database error getting user for auth {email}: {str(e)}")
            # For auth, we return None to trigger 401 instead of 500
            return None
