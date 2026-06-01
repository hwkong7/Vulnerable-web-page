"""Request authentication helpers.

The session model is intentionally weak: the session token is just
"<username>-token" and is fully predictable. There is also no CSRF
protection and tokens never expire. (intentional vulns)
"""
from __future__ import annotations

from typing import Optional

from fastapi import Request

from .database import get_conn


def _user_from_token(token: Optional[str]) -> Optional[dict]:
    if not token:
        return None
    conn = get_conn()
    row = conn.execute("SELECT * FROM users WHERE token = ?", (token,)).fetchone()
    conn.close()
    return dict(row) if row else None


def current_user(request: Request) -> Optional[dict]:
    """Resolve the caller from the `session` cookie or Authorization header."""
    token = request.cookies.get("session")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[len("Bearer "):]
    return _user_from_token(token)
