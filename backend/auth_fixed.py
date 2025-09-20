from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from pydantic import BaseModel, ConfigDict
from hashing import verify_password, get_password_hash
from sqlalchemy.ext.asyncio import AsyncSession

# Security
SECRET_KEY = "your-secret-key-here"  # In production, use environment variables
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Import database service
from database_service import DatabaseService
from db import get_session

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class User(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    username: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    disabled: Optional[bool] = None

class UserInDB(User):
    hashed_password: str

async def get_user_by_email(email: str, session: AsyncSession):
    """
    FIXED: Use the provided session instead of creating a new one
    This prevents session lifecycle issues that cause 500 errors
    """
    db_service = DatabaseService(session)
    return await db_service.get_user_by_email(email)

async def authenticate_user(email: str, password: str, session: AsyncSession):
    """FIXED: Pass session through the call chain"""
    user = await get_user_by_email(email, session)
    if not user:
        return False
    if not verify_password(password, user.hashed_password):
        return False
    return user

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    session: AsyncSession = Depends(get_session)
):
    """
    FIXED: Proper HTTP semantics - always return 401 for auth failures, never 500
    Session lifecycle managed properly to prevent database errors
    """
    # RFC 7235 compliant 401 response with proper WWW-Authenticate header
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired authentication token",
        headers={"WWW-Authenticate": "Bearer realm=\"GreenTrack API\""},
    )
    
    try:
        # JWT validation - any JWT error is an authentication failure (401)
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = TokenData(username=email)
    except JWTError as jwt_error:
        # CRITICAL: JWT errors are authentication failures, not server errors
        # Never let these bubble up as 500s
        raise credentials_exception from jwt_error
    
    try:
        # Database lookup with proper session management
        db_user = await get_user_by_email(email=token_data.username, session=session)
        if db_user is None:
            # User not found is an authentication failure
            raise credentials_exception
        
        # Convert database user to Pydantic user model
        return User(
            username=db_user.email,  # Use email as username
            email=db_user.email,
            full_name=db_user.full_name,
            disabled=not db_user.is_active  # Convert is_active to disabled
        )
    except Exception as db_error:
        # Database errors during auth lookup should still return 401
        # The user's token might be valid but we can't verify due to DB issues
        # Log the actual error but return auth failure to client
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Database error during authentication: {str(db_error)}")
        raise credentials_exception from db_error

async def get_current_active_user(current_user: User = Depends(get_current_user)):
    """
    FIXED: Proper HTTP semantics - 403 for authenticated but disabled users
    This is correct per RFC 7235: user is authenticated but not authorized
    """
    if current_user.disabled:
        # 403 Forbidden: authenticated user lacks sufficient permissions
        # No WWW-Authenticate header needed since user is already authenticated
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="User account is disabled - contact administrator"
        )
    return current_user
