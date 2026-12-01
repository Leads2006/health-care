from datetime import datetime
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class HealthRecordCreate(BaseModel):
    height: float = Field(..., ge=50, le=280, description="Height in centimeters (e.g. 175.0)")
    weight: float = Field(..., ge=20, le=350, description="Weight in kilograms (e.g. 70.0)")
    systolic_bp: int = Field(..., ge=60, le=260, description="Systolic Blood Pressure in mmHg (e.g. 120)")
    diastolic_bp: int = Field(..., ge=40, le=160, description="Diastolic Blood Pressure in mmHg (e.g. 80)")
    heart_rate: int = Field(..., ge=30, le=220, description="Heart rate in beats per minute (e.g. 72)")
    spo2: float = Field(..., ge=50, le=100, description="Oxygen Saturation in % (e.g. 98.0)")
    blood_glucose: float = Field(..., ge=40, le=500, description="Blood Glucose in mg/dL (e.g. 95.0)")
    temperature: float = Field(..., ge=32.0, le=43.0, description="Body Temperature in °C (e.g. 36.8)")
    sleep_hours: float = Field(..., ge=0.0, le=24.0, description="Sleep duration in hours (e.g. 7.5)")
    physical_activity: str = Field(..., description="Sedentary, Light, Moderate, Active")

class HealthAnalysisResponse(BaseModel):
    id: Optional[int] = None
    health_record_id: Optional[int] = None
    bmi: float
    bmi_status: str
    bp_status: str
    heart_rate_status: str
    spo2_status: str
    glucose_status: str
    temperature_status: str
    sleep_status: str
    activity_status: str
    overall_status: str
    contributing_parameters: List[str]
    summary: str
    suggestions: List[str]
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class HealthRecordResponse(BaseModel):
    id: int
    user_id: int
    height: float
    weight: float
    systolic_bp: int
    diastolic_bp: int
    heart_rate: int
    spo2: float
    blood_glucose: float
    temperature: float
    sleep_hours: float
    physical_activity: str
    created_at: datetime
    analysis: Optional[HealthAnalysisResponse] = None

    class Config:
        from_attributes = True

class TrendsResponse(BaseModel):
    dates: List[str]
    weights: List[float]
    bmis: List[float]
    systolic_bps: List[int]
    diastolic_bps: List[int]
    heart_rates: List[int]
    spo2s: List[float]
    blood_glucoses: List[float]

class AdminStatsResponse(BaseModel):
    total_users: int
    total_records: int
    status_breakdown: Dict[str, int]
    avg_bmi: float
    avg_systolic: float
    avg_glucose: float
    recent_records: List[Dict[str, Any]]
