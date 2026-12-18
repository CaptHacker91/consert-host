"""Demo session tokens.

The server creates the user identity and signs it with HMAC. The client never chooses
a user id; it only presents the token it was issued. Swap this module for Supabase Auth
JWT verification when it is integrated (the rest of the app only calls get_current_user).
"""
import hashlib
import hmac
import time
import uuid
from typing import Annotated
from uuid import UUID

from fastapi import Header

from app.core.config import get_settings
from app.services.errors import UnauthorizedError


def issue_demo_token(user_id: UUID) -> tuple[str, int]:
    exp = int(time.time()) + get_settings().demo_session_hours * 3600
    payload = f"{user_id}.{exp}"
    sig = hmac.new(get_settings().secret_key.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}", exp


def _verify(token: str) -> UUID | None:
    try:
        user_id, exp, sig = token.split(".")
        payload = f"{user_id}.{exp}"
        expected = hmac.new(get_settings().secret_key.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected) or int(exp) < time.time():
            return None
        return uuid.UUID(user_id)
    except (ValueError, TypeError):
        return None


def get_optional_user(authorization: Annotated[str | None, Header()] = None) -> UUID | None:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    return _verify(authorization.removeprefix("Bearer ").strip())


def get_current_user(authorization: Annotated[str | None, Header()] = None) -> UUID:
    user_id = get_optional_user(authorization)
    if user_id is None:
        raise UnauthorizedError("Missing or invalid session. Create a demo session first.")
    return user_id