"""SQLite3 database layer for Smart Agriculture AI (Windows 11 compatible)."""

from __future__ import annotations

import hashlib
import hmac
import json
import secrets
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DATA_DIR / "smart_agriculture.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db() -> None:
    """Create all required tables safely on first run."""
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS farmers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                farm_name TEXT NOT NULL DEFAULT 'My Farm',
                location TEXT NOT NULL DEFAULT 'Pune',
                farm_size_acres REAL NOT NULL DEFAULT 2.5,
                soil_type TEXT NOT NULL DEFAULT 'Loam',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS crop_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                farmer_id INTEGER NOT NULL,
                n REAL, p REAL, k REAL, ph REAL,
                temperature REAL, humidity REAL, rainfall REAL,
                top_crop TEXT NOT NULL,
                confidence REAL NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS disease_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                farmer_id INTEGER NOT NULL,
                image_name TEXT NOT NULL,
                predicted_label TEXT NOT NULL,
                confidence REAL NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS soil_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                farmer_id INTEGER NOT NULL,
                field_name TEXT NOT NULL,
                n REAL, p REAL, k REAL, ph REAL,
                organic_carbon REAL, ec REAL, moisture REAL,
                health_score REAL NOT NULL,
                status_label TEXT NOT NULL,
                recommendations_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS irrigation_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                farmer_id INTEGER NOT NULL,
                crop_name TEXT NOT NULL,
                growth_stage TEXT NOT NULL,
                soil_type TEXT NOT NULL,
                method TEXT NOT NULL,
                area_acres REAL NOT NULL,
                daily_liters REAL NOT NULL,
                interval_days INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
            );
            """
        )


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 150_000)
    return f"{salt.hex()}:{digest.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt_hex, key_hex = stored_hash.split(":", 1)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(key_hex)
    except ValueError:
        return False
    computed = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 150_000)
    return hmac.compare_digest(computed, expected)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def register_farmer(
    name: str,
    email: str,
    password: str,
    farm_name: str,
    location: str,
    farm_size_acres: float,
    soil_type: str,
) -> tuple[bool, str]:
    clean_email = email.strip().lower()
    if len(password) < 6:
        return False, "Password must be at least 6 characters."
    try:
        with get_connection() as conn:
            conn.execute(
                """
                INSERT INTO farmers (name, email, password_hash, farm_name, location, farm_size_acres, soil_type, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    name.strip(),
                    clean_email,
                    hash_password(password),
                    farm_name.strip() or "My Farm",
                    location.strip() or "Pune",
                    float(farm_size_acres),
                    soil_type,
                    _now_iso(),
                ),
            )
        return True, "Account created! You can sign in now."
    except sqlite3.IntegrityError:
        return False, "An account with this email already exists."


def authenticate_farmer(email: str, password: str) -> dict[str, Any] | None:
    clean_email = email.strip().lower()
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM farmers WHERE email = ?", (clean_email,)).fetchone()
    if not row:
        return None
    if not verify_password(password, row["password_hash"]):
        return None
    return {k: row[k] for k in row.keys() if k != "password_hash"}


def save_crop_log(farmer_id: int, values: dict[str, float], top_crop: str, confidence: float) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO crop_logs (farmer_id, n, p, k, ph, temperature, humidity, rainfall, top_crop, confidence, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                farmer_id,
                values["N"], values["P"], values["K"], values["ph"],
                values["temperature"], values["humidity"], values["rainfall"],
                top_crop, float(confidence), _now_iso(),
            ),
        )


def save_disease_log(farmer_id: int, image_name: str, predicted_label: str, confidence: float) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO disease_logs (farmer_id, image_name, predicted_label, confidence, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (farmer_id, image_name, predicted_label, float(confidence), _now_iso()),
        )


def save_soil_log(
    farmer_id: int,
    field_name: str,
    metrics: dict[str, float],
    health_score: float,
    status_label: str,
    recommendations: list[str],
) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO soil_logs (
                farmer_id, field_name, n, p, k, ph, organic_carbon, ec, moisture,
                health_score, status_label, recommendations_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                farmer_id, field_name, metrics["n"], metrics["p"], metrics["k"], metrics["ph"],
                metrics["organic_carbon"], metrics["ec"], metrics["moisture"],
                float(health_score), status_label, json.dumps(recommendations), _now_iso(),
            ),
        )


def save_irrigation_log(
    farmer_id: int,
    crop_name: str,
    growth_stage: str,
    soil_type: str,
    method: str,
    area_acres: float,
    daily_liters: float,
    interval_days: int,
) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO irrigation_logs (
                farmer_id, crop_name, growth_stage, soil_type, method, area_acres,
                daily_liters, interval_days, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                farmer_id, crop_name, growth_stage, soil_type, method,
                float(area_acres), float(daily_liters), int(interval_days), _now_iso(),
            ),
        )


def fetch_dashboard_logs(farmer_id: int) -> dict[str, list[dict[str, Any]]]:
    with get_connection() as conn:
        crops = [dict(r) for r in conn.execute("SELECT * FROM crop_logs WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 20", (farmer_id,)).fetchall()]
        diseases = [dict(r) for r in conn.execute("SELECT * FROM disease_logs WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 20", (farmer_id,)).fetchall()]
        soils = [dict(r) for r in conn.execute("SELECT * FROM soil_logs WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 20", (farmer_id,)).fetchall()]
        irrigations = [dict(r) for r in conn.execute("SELECT * FROM irrigation_logs WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 20", (farmer_id,)).fetchall()]
    return {"crops": crops, "diseases": diseases, "soils": soils, "irrigations": irrigations}
