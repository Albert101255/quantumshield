"""SQLAlchemy ORM model for BB84 simulation history metadata."""

from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String, Text

from app.core.database import Base


class SimulationRecord(Base):
    """
    Stores metadata and aggregate metrics for each BB84 simulation run.

    Security Note: Secret keys, OTP plaintexts, and OTP ciphertexts are
    deliberately NOT stored in this table.
    """

    __tablename__ = "simulations"

    id = Column(String(36), primary_key=True, index=True)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )
    num_qubits = Column(Integer, nullable=False)
    eve_probability = Column(Float, nullable=False)
    noise_enabled = Column(Boolean, nullable=False, default=False)
    depolarizing_error = Column(Float, nullable=False, default=0.0)
    readout_error = Column(Float, nullable=False, default=0.0)
    sample_fraction = Column(Float, nullable=False, default=0.25)
    random_seed = Column(Integer, nullable=True)
    channel_mode = Column(String(32), nullable=False)

    sifted_key_length = Column(Integer, nullable=False)
    verification_sample_size = Column(Integer, nullable=False)
    verification_errors = Column(Integer, nullable=False)
    final_key_length = Column(Integer, nullable=False)

    qber = Column(Float, nullable=False)
    qber_threshold = Column(Float, nullable=False, default=11.0)
    intrusion_detected = Column(Boolean, nullable=False)
    security_verdict = Column(String(16), nullable=False)
    verdict_label = Column(String(64), nullable=False)
    verdict_reason = Column(Text, nullable=False)
    execution_time_ms = Column(Float, nullable=False)
    protocol_summary_json = Column(Text, nullable=False)


class OTPSessionRecord(Base):
    """
    Ephemeral SQLite-backed store for active OTP demonstration sessions.

    Separated from `simulations` history; stores sealed (HMAC-keyed stream
    cipher) key payloads with an explicit expiration timestamp so sessions
    survive server restarts without persisting plaintext keys.
    """

    __tablename__ = "otp_sessions"

    simulation_id = Column(String(36), primary_key=True, index=True)
    sealed_final_key = Column(Text, nullable=False)
    security_verdict = Column(String(16), nullable=False)
    key_consumed = Column(Boolean, nullable=False, default=False)
    sealed_used_slice = Column(Text, nullable=True)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    expires_at = Column(DateTime(timezone=True), nullable=False)
