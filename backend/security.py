# security.py
# Python 3.13+. Password hashing with Argon2id, JWT with EdDSA (PyJWT), FastAPI bearer deps, scopes, and optional CSRF helpers.

from __future__ import annotations

import os
import time
import secrets
import hmac
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional, Sequence, Tuple, Callable

from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt  # PyJWT
from argon2 import PasswordHasher
from argon2 import exceptions as argon2_exc


# ----------------------------
# Settings
# ----------------------------

@dataclass(frozen=True)
class SecuritySettings:
    # JWT settings (EdDSA / Ed25519)
    issuer: str = os.getenv("JWT_ISSUER", "https://api.local")
    audience: str = os.getenv("JWT_AUDIENCE", "frontend")
    kid: Optional[str] = os.getenv("JWT_KID", None)

    private_key_pem: Optional[str] = os.getenv("JWT_PRIVATE_KEY")  # PKCS#8 PEM for Ed25519
    public_key_pem: Optional[str] = os.getenv("JWT_PUBLIC_KEY")    # SPKI PEM for Ed25519
    algorithm: str = "EdDSA"
    access_ttl_s: int = int(os.getenv("ACCESS_TTL_S", "900"))      # 15m default
    refresh_ttl_s: int = int(os.getenv("REFRESH_TTL_S", "2592000")) # 30d default
    leeway_s: int = int(os.getenv("JWT_LEEWAY_S", "10"))            # small clock skew

    # Argon2 parameters (tune via env if needed)
    argon2_time_cost: int = int(os.getenv("ARGON2_TIME_COST", "3"))
    argon2_memory_cost: int = int(os.getenv("ARGON2_MEMORY_KIB", "65536"))  # KiB
    argon2_parallelism: int = int(os.getenv("ARGON2_PARALLELISM", "4"))

    # CSRF: header/cookie names for double-submit pattern
    csrf_header: str = os.getenv("CSRF_HEADER", "X-CSRF-Token")
    csrf_cookie: str = os.getenv("CSRF_COOKIE", "csrf_token")


settings = SecuritySettings()


# ----------------------------
# Password hashing (Argon2id)
# ----------------------------

_ph = PasswordHasher(
    time_cost=settings.argon2_time_cost,
    memory_cost=settings.argon2_memory_cost,
    parallelism=settings.argon2_parallelism,
)
# Argon2id is the default and recommended variant in argon2-cffi [argon2 docs].


def hash_password(plaintext: str) -> str:
    """
    Hash a password with Argon2id.
    """
    return _ph.hash(plaintext)


def verify_password(plaintext: str, hashed: str) -> bool:
    """
    Verify a password against an Argon2 hash and signal if rehashing is needed.
    """
    try:
        ok = _ph.verify(hashed, plaintext)
    except argon2_exc.VerifyMismatchError:
        return False
    except argon2_exc.InvalidHash:
        return False
    # Optional: caller can check _ph.check_needs_rehash(hashed) to rotate parameters
    return ok


def needs_rehash(hashed: str) -> bool:
    """
    Check if Argon2 parameters require a rehash (e.g., security upgrades).
    """
    try:
        return _ph.check_needs_rehash(hashed)
    except argon2_exc.InvalidHash:
        return True


# ----------------------------
# JWT (EdDSA / Ed25519 via PyJWT)
# ----------------------------

_http_bearer = HTTPBearer(auto_error=True)


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _require_keys():
    if not settings.private_key_pem or not settings.public_key_pem:
        raise RuntimeError("JWT_PRIVATE_KEY and JWT_PUBLIC_KEY must be set (PEM, Ed25519).")


def _base_claims(sub: str | int, ttl_s: int, token_type: str, scopes: Optional[Sequence[str]]) -> Dict[str, Any]:
    now = _now()
    exp = now + timedelta(seconds=ttl_s)
    claims: Dict[str, Any] = {
        "iss": settings.issuer,
        "aud": settings.audience,
        "iat": int(now.timestamp()),
        "nbf": int(now.timestamp()) - 5,  # small backoff
        "exp": int(exp.timestamp()),
        "sub": str(sub),
        "jti": secrets.token_urlsafe(16),
        "typ": token_type,
        "scopes": list(scopes or []),
    }
    return claims


def create_access_token(sub: str | int, scopes: Optional[Sequence[str]] = None, extra: Optional[Dict[str, Any]] = None) -> str:
    """
    Create a signed access token (short‑lived).
    """
    _require_keys()
    claims = _base_claims(sub, settings.access_ttl_s, "access", scopes)
    if extra:
        claims.update(extra)
    headers = {"alg": settings.algorithm}
    if settings.kid:
        headers["kid"] = settings.kid
    return jwt.encode(
        payload=claims,
        key=settings.private_key_pem,
        algorithm=settings.algorithm,
        headers=headers,
    )


def create_refresh_token(sub: str | int, extra: Optional[Dict[str, Any]] = None) -> str:
    """
    Create a signed refresh token (longer‑lived, fewer scopes).
    """
    _require_keys()
    claims = _base_claims(sub, settings.refresh_ttl_s, "refresh", [])
    if extra:
        claims.update(extra)
    headers = {"alg": settings.algorithm}
    if settings.kid:
        headers["kid"] = settings.kid
    return jwt.encode(
        payload=claims,
        key=settings.private_key_pem,
        algorithm=settings.algorithm,
        headers=headers,
    )


def decode_token(token: str, verify_exp: bool = True) -> Dict[str, Any]:
    """
    Decode and validate a JWT (issuer, audience, signature, and exp unless disabled).
    """
    _require_keys()
    options = {"verify_exp": verify_exp}
    return jwt.decode(
        token,
        key=settings.public_key_pem,
        algorithms=[settings.algorithm],
        issuer=settings.issuer,
        audience=settings.audience,
        leeway=settings.leeway_s,
        options=options,
    )


# ----------------------------
# FastAPI dependencies
# ----------------------------

async def require_token(credentials: HTTPAuthorizationCredentials = Depends(_http_bearer)) -> Dict[str, Any]:
    """
    Dependency that validates a Bearer token and returns its claims.
    """
    token = credentials.credentials
    try:
        claims = decode_token(token, verify_exp=True)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired", headers={"WWW-Authenticate": "Bearer"})
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token", headers={"WWW-Authenticate": "Bearer"})
    return claims


def require_scopes(required: Sequence[str]) -> Callable[[Dict[str, Any]], Dict[str, Any]]:
    """
    Build a dependency that enforces presence of all required scopes in token claims.
    """
    async def _dep(claims: Dict[str, Any] = Depends(require_token)) -> Dict[str, Any]:
        token_scopes = set(claims.get("scopes") or [])
        if not all(s in token_scopes for s in required):
            raise HTTPException(status_code=403, detail="Insufficient scopes")
        return claims
    return _dep


async def current_subject(claims: Dict[str, Any] = Depends(require_token)) -> str:
    """
    Return the current subject (user id) as string from the token.
    """
    sub = claims.get("sub")
    if sub is None:
        raise HTTPException(status_code=401, detail="Missing subject")
    return str(sub)


# ----------------------------
# CSRF (double‑submit, optional for cookie flows)
# ----------------------------

def issue_csrf_token() -> str:
    """
    Generate a CSRF token suitable for use in a cookie and echo in a custom header.
    """
    return secrets.token_urlsafe(32)


def verify_csrf(header_token: str | None, cookie_token: str | None) -> bool:
    """
    Double‑submit token verification using constant‑time comparison.
    """
    if not header_token or not cookie_token:
        return False
    return hmac.compare_digest(header_token, cookie_token)
