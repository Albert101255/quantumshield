"""FastAPI routes for QuantumShield BB84 Simulator."""

from __future__ import annotations

import qiskit
import qiskit_aer
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.schemas.simulation import (
    HealthResponse,
    HistoryDetail,
    HistoryItem,
    NoiseComparisonRequest,
    NoiseComparisonResponse,
    OTPDecryptRequest,
    OTPDecryptResponse,
    OTPEncryptRequest,
    OTPEncryptResponse,
    SimulationRequest,
    SimulationResponse,
    SweepRequest,
    SweepResponse,
)
from app.services.simulation_service import (
    decrypt_with_session_otp,
    encrypt_with_session_otp,
    execute_and_record_simulation,
    execute_noise_comparison,
    execute_sweep,
    get_simulation_detail,
    list_simulation_history,
)

router = APIRouter(prefix="/api", tags=["QuantumShield"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse(
        status="ok",
        app_name=settings.app_name,
        version=settings.version,
        qiskit_version=qiskit.__version__,
        qiskit_aer_version=qiskit_aer.__version__,
    )


@router.post("/simulate", response_model=SimulationResponse)
def run_simulation(
    req: SimulationRequest,
    db: Session = Depends(get_db),
) -> SimulationResponse:
    try:
        return execute_and_record_simulation(req, db)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.post("/simulate/sweep", response_model=SweepResponse)
def run_sweep(req: SweepRequest) -> SweepResponse:
    try:
        return execute_sweep(req)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.post("/simulate/noise-comparison", response_model=NoiseComparisonResponse)
def run_noise_comparison(req: NoiseComparisonRequest) -> NoiseComparisonResponse:
    try:
        return execute_noise_comparison(req)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.post("/otp/encrypt", response_model=OTPEncryptResponse)
def otp_encrypt_endpoint(
    req: OTPEncryptRequest,
    db: Session = Depends(get_db),
) -> OTPEncryptResponse:
    try:
        return encrypt_with_session_otp(req, db)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.post("/otp/decrypt", response_model=OTPDecryptResponse)
def otp_decrypt_endpoint(
    req: OTPDecryptRequest,
    db: Session = Depends(get_db),
) -> OTPDecryptResponse:
    try:
        return decrypt_with_session_otp(req, db)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.get("/history", response_model=list[HistoryItem])
def get_history(
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> list[HistoryItem]:
    return list_simulation_history(db, limit=limit)


@router.get("/history/{simulation_id}", response_model=HistoryDetail)
def get_history_detail(
    simulation_id: str,
    db: Session = Depends(get_db),
) -> HistoryDetail:
    detail = get_simulation_detail(db, simulation_id)
    if detail is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Simulation '{simulation_id}' not found.",
        )
    return detail
