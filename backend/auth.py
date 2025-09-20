from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from pydantic import BaseModel
from hashing import verify_password, get_password_hash

# Security
SECRET_KEY = "your-secret-key-here"  # In production, use environment variables
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Import database service
from database_service import DatabaseService
from db import get_session
from tracing_config import trace_auth_operation, trace_database_operation

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class User(BaseModel):
    username: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    disabled: Optional[bool] = None

class UserInDB(User):
    hashed_password: str

@trace_database_operation("users", "get_by_email")
async def get_user_by_email(email: str, session):
    """
    FIXED: Use provided session instead of creating new one
    This prevents session lifecycle issues that cause 500 errors
    """
    db_service = DatabaseService(session)
    user = await db_service.get_user_by_email(email)
    if user:
        return UserInDB(
            username=user.email,
            email=user.email,
            full_name=user.full_name,
            disabled=not user.is_active,
            hashed_password=user.hashed_password
        )
    return None

async def authenticate_user(email: str, password: str, session):
    """
    FIXED: Accept session parameter for consistency
    """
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

@trace_auth_operation("validate_token")
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    session = Depends(get_session)
):
    """
    FIXED: Accept session as dependency for proper lifecycle management
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = TokenData(username=email)
    except JWTError:
        raise credentials_exception
    
    # Use session dependency instead of creating new session
    user = await get_user_by_email(email=token_data.username, session=session)
    if user is None:
        raise credentials_exception
    return user

async def get_current_active_user(current_user: User = Depends(get_current_user)):
    """
    FIXED: Use 403 instead of 400 for disabled users (proper HTTP semantics)
    """
    if current_user.disabled:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="User account is disabled"
        )
    return current_user
