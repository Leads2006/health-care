from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.user import User
from app.models.health import HealthRecord
from app.schemas.health import HealthRecordCreate, HealthRecordResponse
from app.auth.dependencies import get_current_user
from app.services.health_service import create_and_analyze_record, get_user_records, get_record_by_id, format_analysis_response

router = APIRouter(prefix="/health-records", tags=["Health Records"])

@router.post("", response_model=HealthRecordResponse, status_code=status.HTTP_201_CREATED)
def create_health_record(
    record_in: HealthRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Submits user health parameter measurements, persists the record,
    triggers the multi-parameter analysis engine, saves the analysis, and returns the unified response.
    """
    return create_and_analyze_record(db, current_user.id, record_in)

@router.get("", response_model=List[HealthRecordResponse])
def list_health_records(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retrieves all historical health records belonging exclusively to the authenticated user.
    """
    return get_user_records(db, current_user.id)

@router.get("/{record_id}", response_model=HealthRecordResponse)
def get_single_health_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retrieves a single health record by ID, verifying user ownership.
    """
    record = get_record_by_id(db, record_id, current_user.id)
    return HealthRecordResponse(
        id=record.id,
        user_id=record.user_id,
        height=record.height,
        weight=record.weight,
        systolic_bp=record.systolic_bp,
        diastolic_bp=record.diastolic_bp,
        heart_rate=record.heart_rate,
        spo2=record.spo2,
        blood_glucose=record.blood_glucose,
        temperature=record.temperature,
        sleep_hours=record.sleep_hours,
        physical_activity=record.physical_activity,
        created_at=record.created_at,
        analysis=format_analysis_response(record.analysis)
    )

@router.delete("/{record_id}", status_code=status.HTTP_200_OK)
def delete_health_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Deletes a user's health record and its associated analysis (via cascade).
    """
    record = get_record_by_id(db, record_id, current_user.id)
    db.delete(record)
    db.commit()
    return {"message": f"Health record #{record_id} successfully deleted."}
