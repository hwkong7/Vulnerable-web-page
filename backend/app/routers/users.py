"""User profile + admin endpoints (IDOR + broken access control)."""
from __future__ import annotations

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from ..database import get_conn
from ..deps import current_user

router = APIRouter(prefix="/api", tags=["users"])


@router.get("/profile")
def profile(request: Request, user_id: int | None = None):
    # Mirrors the original lab's /vuln/profile?user_id=1.
    # IDOR (intentional): login is required, but any user_id can be requested
    # and is returned without an ownership check.
    if not current_user(request):
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    conn = get_conn()
    row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    conn.close()
    if not row:
        return JSONResponse({"error": "not_found"}, status_code=404)
    return {"profile": dict(row)}


@router.get("/users/{user_id}")
def get_user(user_id: int, request: Request):
    # IDOR (intentional): any logged-in user can read any other user's full
    # record, including email, balance and plaintext password.
    if not current_user(request):
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    conn = get_conn()
    row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    conn.close()
    if not row:
        return JSONResponse({"error": "not_found"}, status_code=404)
    return dict(row)


@router.get("/admin/users")
def admin_users(request: Request):
    # BROKEN ACCESS CONTROL (intentional): only checks that the caller is logged
    # in, never that role == 'admin'. Returns every user with plaintext passwords.
    if not current_user(request):
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    conn = get_conn()
    rows = conn.execute("SELECT * FROM users").fetchall()
    conn.close()
    return {"admin_users": [dict(r) for r in rows]}


@router.get("/admin/dashboard")
def admin_dashboard(request: Request):
    # Same flaw: no role check on a sensitive "private" dashboard.
    if not current_user(request):
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    conn = get_conn()
    users = conn.execute("SELECT COUNT(*) AS c FROM users").fetchone()["c"]
    orders = conn.execute("SELECT COUNT(*) AS c, COALESCE(SUM(total),0) AS s FROM orders").fetchone()
    conn.close()
    return {
        "tenant_id": 777,
        "plan": "enterprise-trial",
        "billing_contact": "finance@mochi.test",
        "total_users": users,
        "total_orders": orders["c"],
        "gross_revenue": orders["s"],
    }
