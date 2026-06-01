"""Authentication routes (intentionally vulnerable)."""
from __future__ import annotations

from fastapi import APIRouter, Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from ..database import get_conn
from ..deps import current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


class SignupIn(BaseModel):
    username: str
    password: str
    email: str | None = None
    # MASS ASSIGNMENT (intentional): a client may also send `role` and `balance`.
    role: str | None = None
    balance: int | None = None


class LoginIn(BaseModel):
    username: str
    password: str


@router.post("/signup")
def signup(data: SignupIn):
    conn = get_conn()
    exists = conn.execute(
        "SELECT 1 FROM users WHERE username = ?", (data.username,)
    ).fetchone()
    if exists:
        conn.close()
        return JSONResponse({"error": "username_taken"}, status_code=409)

    role = data.role or "user"          # mass assignment -> can self-register as admin
    balance = data.balance if data.balance is not None else 30000
    token = f"{data.username}-token"    # predictable session token

    cur = conn.execute(
        "INSERT INTO users (username, password, email, role, balance, token) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        (data.username, data.password, data.email, role, balance, token),
    )
    conn.commit()
    uid = cur.lastrowid
    conn.close()

    resp = JSONResponse(
        {"id": uid, "username": data.username, "role": role, "balance": balance}
    )
    resp.set_cookie("session", token, httponly=False, samesite="lax")
    return resp


@router.post("/login")
def login(data: LoginIn, response: Response):
    conn = get_conn()
    # SQL INJECTION (intentional): credentials are concatenated into the query.
    # e.g. username = admin'--  bypasses the password check entirely.
    query = (
        "SELECT * FROM users WHERE username = '%s' AND password = '%s'"
        % (data.username, data.password)
    )
    try:
        row = conn.execute(query).fetchone()
    except Exception as exc:  # verbose error disclosure (intentional)
        conn.close()
        return JSONResponse(
            {"error": "query_failed", "detail": str(exc), "query": query},
            status_code=400,
        )
    conn.close()

    if not row:
        return JSONResponse({"error": "invalid_credentials"}, status_code=401)

    user = dict(row)
    resp = JSONResponse(
        {
            "id": user["id"],
            "username": user["username"],
            "role": user["role"],
            "balance": user["balance"],
            "token": user["token"],
        }
    )
    resp.set_cookie("session", user["token"], httponly=False, samesite="lax")
    return resp


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie("session")
    return {"ok": True}


@router.get("/me")
def me(request: Request):
    user = current_user(request)
    if not user:
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    # NOTE: returns the plaintext password too (sensitive data exposure)
    return user
