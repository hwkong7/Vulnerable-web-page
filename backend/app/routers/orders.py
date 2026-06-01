"""Checkout / orders / wallet (price manipulation + payment bypass + IDOR)."""
from __future__ import annotations

import json

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from ..database import get_conn
from ..deps import current_user

router = APIRouter(prefix="/api", tags=["orders"])


class CheckoutIn(BaseModel):
    # PRICE MANIPULATION (intentional): the server trusts the client-supplied
    # total instead of recomputing it from product prices.
    total: int
    items: list = []


@router.post("/checkout")
def checkout(data: CheckoutIn, request: Request):
    user = current_user(request)
    if not user:
        return JSONResponse({"error": "unauthorized"}, status_code=401)

    conn = get_conn()
    # PAYMENT BYPASS (intentional): no real payment, balance is allowed to go
    # negative, and the client-provided total is stored as-is.
    new_balance = user["balance"] - data.total
    conn.execute("UPDATE users SET balance = ? WHERE id = ?", (new_balance, user["id"]))
    cur = conn.execute(
        "INSERT INTO orders (user_id, total, items, status) VALUES (?, ?, ?, 'paid')",
        (user["id"], data.total, json.dumps(data.items, ensure_ascii=False)),
    )
    order_id = cur.lastrowid
    conn.execute("DELETE FROM cart_items WHERE user_id = ?", (user["id"],))
    conn.commit()
    conn.close()
    return {"ok": True, "order_id": order_id, "balance": new_balance, "status": "paid"}


@router.get("/orders")
def my_orders(request: Request):
    user = current_user(request)
    if not user:
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    conn = get_conn()
    rows = conn.execute(
        "SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC", (user["id"],)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


@router.get("/orders/{order_id}")
def get_order(order_id: int, request: Request):
    user = current_user(request)
    if not user:
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    # IDOR (intentional): the order's owner is never compared to the caller,
    # so any logged-in user can read any order by incrementing the id.
    conn = get_conn()
    row = conn.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()
    conn.close()
    if not row:
        return JSONResponse({"error": "not_found"}, status_code=404)
    return dict(row)


class ChargeIn(BaseModel):
    amount: int


@router.post("/wallet/charge")
def charge_wallet(data: ChargeIn, request: Request):
    user = current_user(request)
    if not user:
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    # Virtual money: top up with no real payment, no upper bound (intentional).
    conn = get_conn()
    new_balance = user["balance"] + data.amount
    conn.execute("UPDATE users SET balance = ? WHERE id = ?", (new_balance, user["id"]))
    conn.commit()
    conn.close()
    return {"ok": True, "balance": new_balance}
