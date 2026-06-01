"""Cart and likes."""
from __future__ import annotations

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from ..database import get_conn
from ..deps import current_user

router = APIRouter(prefix="/api", tags=["social"])


def _require(request: Request):
    user = current_user(request)
    if not user:
        return None, JSONResponse({"error": "unauthorized"}, status_code=401)
    return user, None


# ---------- Likes ----------
@router.get("/likes")
def my_likes(request: Request):
    user, err = _require(request)
    if err:
        return err
    conn = get_conn()
    rows = conn.execute(
        "SELECT p.* FROM products p JOIN likes l ON p.id = l.product_id "
        "WHERE l.user_id = ?",
        (user["id"],),
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


@router.post("/likes/{product_id}")
def add_like(product_id: int, request: Request):
    user, err = _require(request)
    if err:
        return err
    conn = get_conn()
    conn.execute(
        "INSERT OR IGNORE INTO likes (user_id, product_id) VALUES (?, ?)",
        (user["id"], product_id),
    )
    conn.commit()
    conn.close()
    return {"liked": True, "product_id": product_id}


@router.delete("/likes/{product_id}")
def remove_like(product_id: int, request: Request):
    user, err = _require(request)
    if err:
        return err
    conn = get_conn()
    conn.execute(
        "DELETE FROM likes WHERE user_id = ? AND product_id = ?",
        (user["id"], product_id),
    )
    conn.commit()
    conn.close()
    return {"liked": False, "product_id": product_id}


# ---------- Cart ----------
@router.get("/cart")
def get_cart(request: Request):
    user, err = _require(request)
    if err:
        return err
    conn = get_conn()
    rows = conn.execute(
        "SELECT c.id AS item_id, c.quantity, p.* FROM cart_items c "
        "JOIN products p ON p.id = c.product_id WHERE c.user_id = ?",
        (user["id"],),
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


class CartIn(BaseModel):
    product_id: int
    quantity: int = 1


@router.post("/cart")
def add_to_cart(data: CartIn, request: Request):
    user, err = _require(request)
    if err:
        return err
    # No validation on quantity -> negative quantities are accepted, which lets
    # the client drive the cart total negative (intentional).
    conn = get_conn()
    existing = conn.execute(
        "SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?",
        (user["id"], data.product_id),
    ).fetchone()
    if existing:
        conn.execute(
            "UPDATE cart_items SET quantity = quantity + ? WHERE id = ?",
            (data.quantity, existing["id"]),
        )
    else:
        conn.execute(
            "INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)",
            (user["id"], data.product_id, data.quantity),
        )
    conn.commit()
    conn.close()
    return {"ok": True}


@router.delete("/cart/{item_id}")
def remove_cart_item(item_id: int, request: Request):
    user, err = _require(request)
    if err:
        return err
    # BROKEN ACCESS CONTROL (intentional): item ownership is not checked, so any
    # logged-in user can delete another user's cart item by id.
    conn = get_conn()
    conn.execute("DELETE FROM cart_items WHERE id = ?", (item_id,))
    conn.commit()
    conn.close()
    return {"ok": True}
