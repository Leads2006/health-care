from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import asc
from app.database import get_db
from app.models.user import User
from app.models.health import HealthRecord
from app.schemas.health import TrendsResponse
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/health-trends", tags=["Trends"])

@router.get("", response_model=TrendsResponse)
def get_user_health_trends(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retrieves chronological time-series data for the authenticated user,
    structured specifically for Chart.js multi-axis visual rendering.
    """
    records = db.query(HealthRecord).filter(
        HealthRecord.user_id == current_user.id
    ).order_by(asc(HealthRecord.created_at)).all()

    dates = []
    weights = []
    bmis = []
    systolic_bps = []
    diastolic_bps = []
    heart_rates = []
    spo2s = []
    blood_glucoses = []

    for r in records:
        dates.append(r.created_at.strftime("%Y-%m-%d %H:%M") if r.created_at else "N/A")
        weights.append(round(r.weight, 1))
        # Compute or grab BMI from analysis
        if r.analysis:
            bmis.append(round(r.analysis.bmi, 1))
        else:
            h_m = r.height / 100.0
            bmis.append(round(r.weight / (h_m * h_m), 1))
        systolic_bps.append(r.systolic_bp)
        diastolic_bps.append(r.diastolic_bp)
        heart_rates.append(r.heart_rate)
        spo2s.append(round(r.spo2, 1))
        blood_glucoses.append(round(r.blood_glucose, 1))

    return TrendsResponse(
        dates=dates,
        weights=weights,
        bmis=bmis,
        systolic_bps=systolic_bps,
        diastolic_bps=diastolic_bps,
        heart_rates=heart_rates,
        spo2s=spo2s,
        blood_glucoses=blood_glucoses
    )
