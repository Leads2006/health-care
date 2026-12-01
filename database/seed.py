"""
Database Seed Script
Used optionally to populate the database with initial demonstration users and sample health check-in records.
Run with: python database/seed.py
"""

import sys
import os
import json

# Ensure backend directory is in python path
backend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
sys.path.insert(0, backend_path)

from app.database import SessionLocal, Base, engine
from app.models.user import User, AdminUser
from app.models.health import HealthRecord, HealthAnalysis
from app.auth.security import get_password_hash
from app.analysis.health_analysis_engine import run_health_analysis

def run_seed():
    print("[Seed] Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Create Admin User
        admin_email = "admin@health.com"
        admin = db.query(User).filter(User.email == admin_email).first()
        if not admin:
            print(f"[Seed] Creating Admin user: {admin_email}")
            admin = User(
                name="System Administrator",
                email=admin_email,
                password_hash=get_password_hash("AdminPass123!"),
                age=35,
                gender="Other",
                is_admin=True
            )
            db.add(admin)
            db.flush()
            admin_profile = AdminUser(user_id=admin.id, role="superadmin")
            db.add(admin_profile)
            db.commit()
            print("[Seed] Admin user created with password 'AdminPass123!'")
        else:
            print("[Seed] Admin user already exists.")

        # 2. Create Demo User
        demo_email = "sarah.chen@example.com"
        demo_user = db.query(User).filter(User.email == demo_email).first()
        if not demo_user:
            print(f"[Seed] Creating Demo user: {demo_email}")
            demo_user = User(
                name="Dr. Sarah Chen",
                email=demo_email,
                password_hash=get_password_hash("Password123!"),
                age=28,
                gender="Female",
                is_admin=False
            )
            db.add(demo_user)
            db.flush()

            # Seed 3 historical check-in records for Sarah
            samples = [
                {
                    "height": 168.0,
                    "weight": 68.5,
                    "systolic_bp": 128,
                    "diastolic_bp": 82,
                    "heart_rate": 78,
                    "spo2": 97.0,
                    "blood_glucose": 104.0,
                    "temperature": 36.7,
                    "sleep_hours": 6.0,
                    "physical_activity": "Light"
                },
                {
                    "height": 168.0,
                    "weight": 67.2,
                    "systolic_bp": 122,
                    "diastolic_bp": 80,
                    "heart_rate": 74,
                    "spo2": 98.0,
                    "blood_glucose": 96.0,
                    "temperature": 36.6,
                    "sleep_hours": 7.0,
                    "physical_activity": "Moderate"
                },
                {
                    "height": 168.0,
                    "weight": 66.0,
                    "systolic_bp": 118,
                    "diastolic_bp": 78,
                    "heart_rate": 70,
                    "spo2": 99.0,
                    "blood_glucose": 92.0,
                    "temperature": 36.6,
                    "sleep_hours": 8.0,
                    "physical_activity": "Active"
                }
            ]

            for s in samples:
                rec = HealthRecord(user_id=demo_user.id, **s)
                db.add(rec)
                db.flush()
                analysis = run_health_analysis(s)
                db_analysis = HealthAnalysis(
                    health_record_id=rec.id,
                    bmi=analysis["bmi"],
                    bmi_status=analysis["bmi_status"],
                    bp_status=analysis["bp_status"],
                    heart_rate_status=analysis["heart_rate_status"],
                    spo2_status=analysis["spo2_status"],
                    glucose_status=analysis["glucose_status"],
                    temperature_status=analysis["temperature_status"],
                    sleep_status=analysis["sleep_status"],
                    activity_status=analysis["activity_status"],
                    overall_status=analysis["overall_status"],
                    analysis_summary=analysis["summary"],
                    contributing_parameters=json.dumps(analysis["contributing_parameters"]),
                    suggestions=json.dumps(analysis["suggestions"])
                )
                db.add(db_analysis)

            db.commit()
            print("[Seed] Demo user created with 3 historical trend records!")
        else:
            print("[Seed] Demo user already exists.")

        print("[Seed] Seeding completed successfully.")

    except Exception as e:
        db.rollback()
        print(f"[Seed] Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    run_seed()
