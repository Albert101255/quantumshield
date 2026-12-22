"""
In-Memory Ephemeral Session Key Store for OTP Demonstration.

Secret keys are kept strictly in memory for active sessions and are NEVER
persisted to SQLite or returned in full in dashboard responses.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from threading import Lock


@dataclass
class SessionKeyState:
    simulation_id: str
    final_key_bits: list[int]
    security_verdict: str
    key_consumed: bool = False
    used_key_slice: list[int] = field(default_factory=list)


class SessionKeyStore:
    """Thread-safe in-memory store for active BB84 session keys."""

    def __init__(self) -> None:
        self._lock = Lock()
        self._sessions: dict[str, SessionKeyState] = {}

    def save_session(
        self,
        simulation_id: str,
        final_key_bits: list[int],
        security_verdict: str,
    ) -> None:
        with self._lock:
            self._sessions[simulation_id] = SessionKeyState(
                simulation_id=simulation_id,
                final_key_bits=list(final_key_bits),
                security_verdict=security_verdict,
            )

    def get_session(self, simulation_id: str) -> SessionKeyState | None:
        with self._lock:
            return self._sessions.get(simulation_id)

    def mark_consumed(self, simulation_id: str, used_slice: list[int]) -> None:
        with self._lock:
            state = self._sessions.get(simulation_id)
            if state is not None:
                state.key_consumed = True
                state.used_key_slice = list(used_slice)


session_key_store = SessionKeyStore()
