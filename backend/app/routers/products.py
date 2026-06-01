"""Product catalog + reviews (SQL injection + stored XSS)."""
from __future__ import annotations

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from ..database import get_conn
from ..deps import current_user

router = APIRouter(prefix="/api", tags=["products"])


@router.get("/products")
def list_products(q: str | None = None):
    conn = get_conn()
    if q:
        # SQL INJECTION (intentional): search term concatenated directly.
        sql = "SELECT * FROM products WHERE name LIKE '%%%s%%'" % q
        try:
            rows = conn.execute(sql).fetchall()
        except Exception as exc:
            conn.close()
            return JSONResponse(
                {"error": "query_failed", "detail": str(exc), "query": sql},
                status_code=400,
            )
    else:
        rows = conn.execute("SELECT * FROM products").fetchall()
    conn.close()
    return [dict(r) for r in rows]


@router.get("/products/{product_id}")
def get_product(product_id: int):
    conn = get_conn()
    row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    conn.close()
    if not row:
        return JSONResponse({"error": "not_found"}, status_code=404)
    return dict(row)


@router.get("/products/{product_id}/reviews")
def get_reviews(product_id: int):
    conn = get_conn()
    rows = conn.execute(
        "SELECT * FROM reviews WHERE product_id = ? ORDER BY id DESC", (product_id,)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


class ReviewIn(BaseModel):
    content: str


@router.post("/products/{product_id}/reviews")
def add_review(product_id: int, data: ReviewIn, request: Request):
    user = current_user(request)
    if not user:
        return JSONResponse({"error": "unauthorized"}, status_code=401)

    conn = get_conn()
    # STORED XSS (intentional): content is stored verbatim and later rendered
    # with dangerouslySetInnerHTML on the client.
    conn.execute(
        "INSERT INTO reviews (product_id, user_id, username, content) "
        "VALUES (?, ?, ?, ?)",
        (product_id, user["id"], user["username"], data.content),
    )
    conn.commit()
    conn.close()
    return {"ok": True}
