# security.py
from __future__ import annotations

import os
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext

from db import get_user_by_username  # uses the users table in db.py


# ----------------------------
# Settings (env-driven)
# ----------------------------

# Use a strong, random secret in production; rotate via deploy tooling or vault
SECRET_KEY: str = os.getenv("SECRET_KEY", "change-me-please-very-secret-and-long")
ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))

# OAuth2 Password flow expects a token endpoint; keep aligned with main.py
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")

# Passlib context; bcrypt is widely recommended and supported
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ----------------------------
# Password hashing
# ----------------------------

def hash_password(password: str) -> str:
    """
    Hash a plaintext password using Passlib's CryptContext with bcrypt.
    """
    return pwd_context.hash(password)  # bcrypt with salt managed by Passlib [7][8]


def verify_password(plain_password: str, password_hash: str) -> bool:
    """
    Verify a plaintext password against a hashed password.
    """
    try:
        return pwd_context.verify(plain_password, password_hash)  # constant-time verify [7][8]
    except Exception:
        return False


# ----------------------------
# JWT helpers
# ----------------------------

def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """
    Create a signed JWT access token with exp/iat/nbf/jti claims.
    - data should include at least {"sub": <username>}
    """
    to_encode = data.copy()
    now = _utcnow()
    expire = now + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update(
        {
            "exp": expire,
            "iat": now,
            "nbf": now,
            "jti": str(uuid.uuid4()),
        }
    )
    token = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)  # HS256 by default [5][8]
    return token


def decode_token(token: str) -> Dict[str, Any]:
    """
    Decode and validate a JWT token; raises JWTError on invalid signature/claims.
    """
    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])  # validates exp/nbf/iat by default [5][8]
    return payload


# ----------------------------
# Dependency: current user
# ----------------------------

def _credentials_exception(detail: str = "Invalid credentials") -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},  # required for OAuth2 flows
    )


async def get_current_user(token: str = Depends(oauth2_scheme)) -> Dict[str, Any]:
    """
    Resolve the current user from a Bearer token:
    - Decodes JWT and extracts "sub" (username)
    - Loads user from DB to ensure the account still exists
    """
    try:
        payload = decode_token(token)  # raises JWTError on invalid/expired tokens [1][8]
    except JWTError:
        raise _credentials_exception("Could not validate credentials")

    username = payload.get("sub")
    if not username or not isinstance(username, str):
        raise _credentials_exception("Token missing subject")

    user = get_user_by_username(username)
    if not user:
        # User might have been deleted/renamed; treat as invalid
        raise _credentials_exception("User not found")

    return user
