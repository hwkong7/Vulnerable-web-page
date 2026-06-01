"""Mochi Market — deliberately vulnerable shopping-mall API.

For security training / scanner demonstrations only. Never deploy publicly.
"""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import init_db
from .routers import auth, orders, products, social, users

app = FastAPI(title="Mochi Market (Vulnerable Lab)", version="1.0.0")

# Wide-open CORS with credentials (intentional vuln): reflects any origin.
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup() -> None:
    init_db()


@app.get("/health")
def health():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(products.router)
app.include_router(social.router)
app.include_router(orders.router)
app.include_router(users.router)
