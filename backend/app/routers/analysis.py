import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.health import HealthAnalysis
from app.schemas.health import HealthAnalysisResponse
from app.auth.dependencies import get_current_user
from app.services.health_service import get_record_by_id, format_analysis_response
from app.analysis.health_analysis_engine import run_health_analysis

router = APIRouter(prefix="/health-records", tags=["Analysis"])

@router.get("/{record_id}/analysis", response_model=HealthAnalysisResponse)
def get_analysis_for_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retrieves the intelligent multi-parameter analysis for a specific record.
    """
    record = get_record_by_id(db, record_id, current_user.id)
    if not record.analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No analysis generated yet for this health record."
        )
    return format_analysis_response(record.analysis)

@router.post("/{record_id}/analyze", response_model=HealthAnalysisResponse)
def rerun_analysis_for_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Re-executes the multi-parameter analysis engine on a stored record.
    """
    record = get_record_by_id(db, record_id, current_user.id)
    
    # Run analysis
    analysis_dict = run_health_analysis({
        "height": record.height,
        "weight": record.weight,
        "systolic_bp": record.systolic_bp,
        "diastolic_bp": record.diastolic_bp,
        "heart_rate": record.heart_rate,
        "spo2": record.spo2,
        "blood_glucose": record.blood_glucose,
        "temperature": record.temperature,
        "sleep_hours": record.sleep_hours,
        "physical_activity": record.physical_activity
    })

    if record.analysis:
        record.analysis.bmi = analysis_dict["bmi"]
        record.analysis.bmi_status = analysis_dict["bmi_status"]
        record.analysis.bp_status = analysis_dict["bp_status"]
        record.analysis.heart_rate_status = analysis_dict["heart_rate_status"]
        record.analysis.spo2_status = analysis_dict["spo2_status"]
        record.analysis.glucose_status = analysis_dict["glucose_status"]
        record.analysis.temperature_status = analysis_dict["temperature_status"]
        record.analysis.sleep_status = analysis_dict["sleep_status"]
        record.analysis.activity_status = analysis_dict["activity_status"]
        record.analysis.overall_status = analysis_dict["overall_status"]
        record.analysis.analysis_summary = analysis_dict["summary"]
        record.analysis.contributing_parameters = json.dumps(analysis_dict["contributing_parameters"])
        record.analysis.suggestions = json.dumps(analysis_dict["suggestions"])
        analysis_obj = record.analysis
    else:
        analysis_obj = HealthAnalysis(
            health_record_id=record.id,
            bmi=analysis_dict["bmi"],
            bmi_status=analysis_dict["bmi_status"],
            bp_status=analysis_dict["bp_status"],
            heart_rate_status=analysis_dict["heart_rate_status"],
            spo2_status=analysis_dict["spo2_status"],
            glucose_status=analysis_dict["glucose_status"],
            temperature_status=analysis_dict["temperature_status"],
            sleep_status=analysis_dict["sleep_status"],
            activity_status=analysis_dict["activity_status"],
            overall_status=analysis_dict["overall_status"],
            analysis_summary=analysis_dict["summary"],
            contributing_parameters=json.dumps(analysis_dict["contributing_parameters"]),
            suggestions=json.dumps(analysis_dict["suggestions"])
        )
        db.add(analysis_obj)

    db.commit()
    db.refresh(analysis_obj)
    return format_analysis_response(analysis_obj)
