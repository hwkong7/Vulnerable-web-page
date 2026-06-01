"""SQLite helpers and seed data for Mochi Market.

NOTE: This is a deliberately vulnerable lab application built for security
training / scanner demonstrations. Do NOT use any of this code in production.
"""
from __future__ import annotations

import os
import sqlite3
from pathlib import Path

DB_PATH = os.environ.get("DB_PATH", str(Path(__file__).resolve().parent / "mochi.db"))


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(reset: bool = False) -> None:
    if reset and os.path.exists(DB_PATH):
        os.remove(DB_PATH)

    conn = get_conn()
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,          -- stored in plaintext (intentional vuln)
            email TEXT,
            role TEXT NOT NULL DEFAULT 'user',
            balance INTEGER NOT NULL DEFAULT 30000,
            token TEXT                       -- predictable session token (intentional)
        );

        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            price INTEGER NOT NULL,
            image TEXT,
            stock INTEGER NOT NULL DEFAULT 99
        );

        CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            username TEXT NOT NULL,
            content TEXT NOT NULL,           -- rendered as raw HTML on the client (stored XSS)
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS likes (
            user_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            PRIMARY KEY (user_id, product_id)
        );

        CREATE TABLE IF NOT EXISTS cart_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            total INTEGER NOT NULL,
            items TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'paid',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        """
    )

    cur.execute("SELECT COUNT(*) AS c FROM users")
    if cur.fetchone()["c"] == 0:
        _seed(cur)

    conn.commit()
    conn.close()


def _seed(cur: sqlite3.Cursor) -> None:
    users = [
        ("kim", "kim1234", "kim@mochi.test", "user", 30000, "kim-token"),
        ("lee", "lee1234", "lee@mochi.test", "user", 52000, "lee-token"),
        ("admin", "admin!@#", "admin@mochi.test", "admin", 999999, "admin-token"),
    ]
    cur.executemany(
        "INSERT INTO users (username, password, email, role, balance, token) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        users,
    )

    products = [
        ("모찌 토끼 인형", "말랑말랑 귀여운 토끼 인형이에요 🐰", 18000,
         "https://placehold.co/400x400/ffd6e8/ff85a2?text=Mochi+Bunny", 50),
        ("푸딩 고양이 키링", "달콤한 푸딩 고양이 키링 🐱🍮", 7500,
         "https://placehold.co/400x400/fff3c4/f0a500?text=Pudding+Cat", 120),
        ("구름 베어 담요", "구름처럼 포근한 곰돌이 담요 ☁️🐻", 32000,
         "https://placehold.co/400x400/d6eaff/6ca8ff?text=Cloud+Bear", 30),
        ("딸기 판다 머그컵", "딸기우유색 판다 머그컵 🐼🍓", 12000,
         "https://placehold.co/400x400/ffe0e9/ff6f91?text=Berry+Panda", 80),
        ("마카롱 양말 세트", "파스텔 마카롱 컬러 양말 5종 🧦", 9900,
         "https://placehold.co/400x400/e8f5e9/81c784?text=Macaron+Socks", 200),
        ("별가루 다이어리", "반짝이는 별가루 다이어리 ✨📔", 15000,
         "https://placehold.co/400x400/ede7f6/9575cd?text=Stardust+Diary", 60),
    ]
    cur.executemany(
        "INSERT INTO products (name, description, price, image, stock) "
        "VALUES (?, ?, ?, ?, ?)",
        products,
    )

    reviews = [
        (1, 1, "kim", "너무 귀여워요!! 강추합니다 💕"),
        (1, 2, "lee", "촉감이 정말 부드러워요 😊"),
        (2, 2, "lee", "키링 색감이 예뻐요!"),
    ]
    cur.executemany(
        "INSERT INTO reviews (product_id, user_id, username, content) "
        "VALUES (?, ?, ?, ?)",
        reviews,
    )
