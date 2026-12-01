import json
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import desc
from fastapi import HTTPException, status

from app.models.health import HealthRecord, HealthAnalysis
from app.models.user import User
from app.schemas.health import HealthRecordCreate, HealthAnalysisResponse, HealthRecordResponse
from app.analysis.health_analysis_engine import run_health_analysis

def format_analysis_response(analysis: Optional[HealthAnalysis]) -> Optional[HealthAnalysisResponse]:
    if not analysis:
        return None
    
    try:
        contributing = json.loads(analysis.contributing_parameters) if analysis.contributing_parameters else []
    except Exception:
        contributing = []

    try:
        suggestions = json.loads(analysis.suggestions) if analysis.suggestions else []
    except Exception:
        suggestions = []

    return HealthAnalysisResponse(
        id=analysis.id,
        health_record_id=analysis.health_record_id,
        bmi=analysis.bmi,
        bmi_status=analysis.bmi_status,
        bp_status=analysis.bp_status,
        heart_rate_status=analysis.heart_rate_status,
        spo2_status=analysis.spo2_status,
        glucose_status=analysis.glucose_status,
        temperature_status=analysis.temperature_status,
        sleep_status=analysis.sleep_status,
        activity_status=analysis.activity_status,
        overall_status=analysis.overall_status,
        contributing_parameters=contributing,
        summary=analysis.analysis_summary,
        suggestions=suggestions,
        created_at=analysis.created_at
    )

def create_and_analyze_record(db: Session, user_id: int, record_in: HealthRecordCreate) -> HealthRecordResponse:
    # 1. Create health record model
    new_record = HealthRecord(
        user_id=user_id,
        height=record_in.height,
        weight=record_in.weight,
        systolic_bp=record_in.systolic_bp,
        diastolic_bp=record_in.diastolic_bp,
        heart_rate=record_in.heart_rate,
        spo2=record_in.spo2,
        blood_glucose=record_in.blood_glucose,
        temperature=record_in.temperature,
        sleep_hours=record_in.sleep_hours,
        physical_activity=record_in.physical_activity
    )
    db.add(new_record)
    db.flush()  # Populates new_record.id

    # 2. Run Intelligent Multi-Parameter Analysis
    analysis_dict = run_health_analysis(record_in.model_dump())

    # 3. Create Analysis Record
    new_analysis = HealthAnalysis(
        health_record_id=new_record.id,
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
    db.add(new_analysis)
    db.commit()
    db.refresh(new_record)
    db.refresh(new_analysis)

    return HealthRecordResponse(
        id=new_record.id,
        user_id=new_record.user_id,
        height=new_record.height,
        weight=new_record.weight,
        systolic_bp=new_record.systolic_bp,
        diastolic_bp=new_record.diastolic_bp,
        heart_rate=new_record.heart_rate,
        spo2=new_record.spo2,
        blood_glucose=new_record.blood_glucose,
        temperature=new_record.temperature,
        sleep_hours=new_record.sleep_hours,
        physical_activity=new_record.physical_activity,
        created_at=new_record.created_at,
        analysis=format_analysis_response(new_analysis)
    )

def get_user_records(db: Session, user_id: int) -> List[HealthRecordResponse]:
    records = db.query(HealthRecord).filter(
        HealthRecord.user_id == user_id
    ).order_by(desc(HealthRecord.created_at)).all()

    result = []
    for r in records:
        result.append(
            HealthRecordResponse(
                id=r.id,
                user_id=r.user_id,
                height=r.height,
                weight=r.weight,
                systolic_bp=r.systolic_bp,
                diastolic_bp=r.diastolic_bp,
                heart_rate=r.heart_rate,
                spo2=r.spo2,
                blood_glucose=r.blood_glucose,
                temperature=r.temperature,
                sleep_hours=r.sleep_hours,
                physical_activity=r.physical_activity,
                created_at=r.created_at,
                analysis=format_analysis_response(r.analysis)
            )
        )
    return result

def get_record_by_id(db: Session, record_id: int, user_id: int) -> HealthRecord:
    record = db.query(HealthRecord).filter(HealthRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Health record not found.")
    if record.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied to this health record.")
    return record
