"""Application configuration and secret validation for QuantumShield backend."""

import os
import secrets
from pathlib import Path
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DEFAULT_DB_PATH = Path(
    os.getenv("QUANTUMSHIELD_DB_PATH", str(BASE_DIR / "quantumshield.db"))
)

MIN_SECRET_LENGTH = 32


def resolve_session_secret(env: str, raw_secret: str | None) -> str:
    """
    Resolve the session sealing secret.

    - In production (`QUANTUMSHIELD_ENV=production`), a strong environment-provided
      secret (>= 32 characters) is strictly required; missing or weak secrets
      raise a ValueError immediately.
    - In non-production (`development` / `test`), an explicit env secret is used
      if valid; otherwise an ephemeral per-process CSPRNG secret is generated
      (never a hardcoded static fallback).
    """
    normalized_env = (env or "development").strip().lower()
    candidate = (raw_secret or "").strip()

    if normalized_env == "production":
        if len(candidate) < MIN_SECRET_LENGTH:
            raise ValueError(
                "QUANTUMSHIELD_SESSION_SECRET must be set to a strong secret "
                f"(at least {MIN_SECRET_LENGTH} characters) when QUANTUMSHIELD_ENV=production."
            )
        return candidate

    if candidate:
        if len(candidate) < MIN_SECRET_LENGTH:
            raise ValueError(
                f"QUANTUMSHIELD_SESSION_SECRET is too short ({len(candidate)} chars); "
                f"minimum {MIN_SECRET_LENGTH} characters required."
            )
        return candidate

    # Ephemeral per-process CSPRNG secret for local development/testing
    return secrets.token_urlsafe(32)


class Settings(BaseModel):
    app_name: str = "QuantumShield BB84 Simulator API"
    version: str = "1.0.0"
    environment: str = os.getenv("QUANTUMSHIELD_ENV", "development").lower()
    database_url: str = os.getenv("QUANTUMSHIELD_DB_URL", f"sqlite:///{DEFAULT_DB_PATH}")
    session_secret: str = resolve_session_secret(
        os.getenv("QUANTUMSHIELD_ENV", "development"),
        os.getenv("QUANTUMSHIELD_SESSION_SECRET"),
    )
    otp_session_ttl_hours: int = int(os.getenv("QUANTUMSHIELD_OTP_TTL_HOURS", "24"))
    qber_threshold: float = 11.0
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]


settings = Settings()
