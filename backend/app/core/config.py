"""Application configuration for QuantumShield backend."""

from pathlib import Path
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DEFAULT_DB_PATH = BASE_DIR / "quantumshield.db"


class Settings(BaseModel):
    app_name: str = "QuantumShield BB84 Simulator API"
    version: str = "1.0.0"
    database_url: str = f"sqlite:///{DEFAULT_DB_PATH}"
    qber_threshold: float = 11.0
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]


settings = Settings()
