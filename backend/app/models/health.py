from datetime import datetime
from sqlalchemy import Column, Integer, Float, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class HealthRecord(Base):
    __tablename__ = "health_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    height = Column(Float, nullable=False)            # in cm
    weight = Column(Float, nullable=False)            # in kg
    systolic_bp = Column(Integer, nullable=False)     # mmHg
    diastolic_bp = Column(Integer, nullable=False)    # mmHg
    heart_rate = Column(Integer, nullable=False)      # bpm
    spo2 = Column(Float, nullable=False)              # %
    blood_glucose = Column(Float, nullable=False)     # mg/dL
    temperature = Column(Float, nullable=False)       # °C
    sleep_hours = Column(Float, nullable=False)       # hours
    physical_activity = Column(String(50), nullable=False)  # Sedentary, Moderate, Active, etc.
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    # Relationships
    user = relationship("User", back_populates="health_records")
    analysis = relationship("HealthAnalysis", back_populates="health_record", uselist=False, cascade="all, delete-orphan")

class HealthAnalysis(Base):
    __tablename__ = "health_analysis"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    health_record_id = Column(Integer, ForeignKey("health_records.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    bmi = Column(Float, nullable=False)
    bmi_status = Column(String(50), nullable=False)
    bp_status = Column(String(50), nullable=False)
    heart_rate_status = Column(String(50), nullable=False)
    spo2_status = Column(String(50), nullable=False)
    glucose_status = Column(String(50), nullable=False)
    temperature_status = Column(String(50), nullable=False)
    sleep_status = Column(String(50), nullable=False)
    activity_status = Column(String(50), nullable=False)
    overall_status = Column(String(50), nullable=False)
    analysis_summary = Column(Text, nullable=False)
    contributing_parameters = Column(Text, nullable=True)  # JSON-encoded array
    suggestions = Column(Text, nullable=True)              # JSON-encoded array
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    health_record = relationship("HealthRecord", back_populates="analysis")
