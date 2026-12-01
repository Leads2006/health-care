from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from typing import List, Dict, Any

from app.database import get_db
from app.models.user import User
from app.models.health import HealthRecord, HealthAnalysis
from app.schemas.health import AdminStatsResponse
from app.schemas.auth import UserResponse
from app.auth.dependencies import get_current_admin

router = APIRouter(prefix="/admin", tags=["Administration"])

@router.get("/statistics", response_model=AdminStatsResponse)
def get_admin_statistics(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """
    Computes system-wide aggregate metrics, risk distribution, and averages.
    """
    total_users = db.query(User).count()
    total_records = db.query(HealthRecord).count()

    # Status distribution
    status_counts = db.query(
        HealthAnalysis.overall_status, 
        func.count(HealthAnalysis.id)
    ).group_by(HealthAnalysis.overall_status).all()

    breakdown = {status: count for status, count in status_counts}

    # Averages
    avg_bmi = db.query(func.avg(HealthAnalysis.bmi)).scalar() or 0.0
    avg_systolic = db.query(func.avg(HealthRecord.systolic_bp)).scalar() or 0.0
    avg_glucose = db.query(func.avg(HealthRecord.blood_glucose)).scalar() or 0.0

    # Recent submissions
    recent_recs = db.query(HealthRecord).order_by(desc(HealthRecord.created_at)).limit(10).all()
    recent_data = []
    for r in recent_recs:
        recent_data.append({
            "id": r.id,
            "user_id": r.user_id,
            "patient_name": r.user.name if r.user else f"User #{r.user_id}",
            "bp": f"{r.systolic_bp}/{r.diastolic_bp}",
            "heart_rate": r.heart_rate,
            "spo2": r.spo2,
            "overall_status": r.analysis.overall_status if r.analysis else "Pending",
            "created_at": r.created_at.strftime("%Y-%m-%d %H:%M") if r.created_at else "N/A"
        })

    return AdminStatsResponse(
        total_users=total_users,
        total_records=total_records,
        status_breakdown=breakdown,
        avg_bmi=round(float(avg_bmi), 1),
        avg_systolic=round(float(avg_systolic), 1),
        avg_glucose=round(float(avg_glucose), 1),
        recent_records=recent_data
    )

@router.get("/users", response_model=List[UserResponse])
def get_admin_users(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """
    Returns list of registered users (passwords excluded).
    """
    return db.query(User).order_by(desc(User.created_at)).all()

@router.get("/records")
def get_admin_records(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """
    Returns recent system-wide health records with patient metadata.
    """
    records = db.query(HealthRecord).order_by(desc(HealthRecord.created_at)).limit(50).all()
    results = []
    for r in records:
        results.append({
            "id": r.id,
            "user_id": r.user_id,
            "user_name": r.user.name if r.user else "Unknown",
            "user_email": r.user.email if r.user else "Unknown",
            "user_age": r.user.age if r.user else 0,
            "user_gender": r.user.gender if r.user else "N/A",
            "weight": r.weight,
            "height": r.height,
            "systolic_bp": r.systolic_bp,
            "diastolic_bp": r.diastolic_bp,
            "heart_rate": r.heart_rate,
            "spo2": r.spo2,
            "blood_glucose": r.blood_glucose,
            "temperature": r.temperature,
            "sleep_hours": r.sleep_hours,
            "physical_activity": r.physical_activity,
            "overall_status": r.analysis.overall_status if r.analysis else "N/A",
            "bmi": r.analysis.bmi if r.analysis else None,
            "created_at": r.created_at.strftime("%Y-%m-%d %H:%M") if r.created_at else "N/A"
        })
    return results
