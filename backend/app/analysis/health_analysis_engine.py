"""
Intelligent Multi-Parameter Health Analysis Engine
Analyzes biometric and vital health parameters holistically to assess health risk
and provide actionable lifestyle guidance.

DISCLAIMER:
This engine provides informational analysis only and does NOT provide a medical diagnosis
or prescribe medications. Always consult a qualified healthcare professional for medical advice.
"""

from typing import Dict, Any, List

# Configurable Clinical Reference Ranges
REFERENCE_RANGES = {
    "bmi": {
        "underweight": 18.5,
        "normal_max": 24.9,
        "overweight_max": 29.9,
        "obese_1_max": 34.9,
    },
    "blood_pressure": {
        # Systolic / Diastolic thresholds (AHA guidelines)
        "normal": {"systolic": 120, "diastolic": 80},
        "elevated": {"systolic": 129, "diastolic": 80},
        "stage1": {"systolic": 139, "diastolic": 89},
        "stage2": {"systolic": 180, "diastolic": 120},
    },
    "heart_rate": {
        "bradycardia": 60,
        "normal_max": 100,
        "tachycardia_high": 120,
    },
    "spo2": {
        "critical": 90.0,
        "low": 94.0,
        "normal_min": 95.0,
    },
    "blood_glucose": {
        "hypo": 70.0,
        "normal_max": 99.0,
        "prediabetes_max": 125.0,
    },
    "temperature": {
        "hypothermia": 35.5,
        "normal_min": 36.1,
        "normal_max": 37.2,
        "fever_low": 38.0,
    },
    "sleep": {
        "severe_low": 5.0,
        "low": 6.9,
        "optimal_min": 7.0,
        "optimal_max": 9.0,
    }
}

MEDICAL_DISCLAIMER = (
    "This application provides informational analysis and does not provide a medical diagnosis. "
    "Consult a qualified healthcare professional for medical advice."
)


def calculate_bmi(weight_kg: float, height_cm: float) -> tuple[float, str]:
    """Calculates BMI and returns rounded value and clinical status."""
    if height_cm <= 0:
        return 0.0, "Invalid Height"
    height_m = height_cm / 100.0
    bmi = round(weight_kg / (height_m * height_m), 1)

    ranges = REFERENCE_RANGES["bmi"]
    if bmi < ranges["underweight"]:
        status = "Underweight"
    elif bmi <= ranges["normal_max"]:
        status = "Normal"
    elif bmi <= ranges["overweight_max"]:
        status = "Overweight"
    elif bmi <= ranges["obese_1_max"]:
        status = "Obese Class I"
    else:
        status = "Obese Class II+"
    return bmi, status


def evaluate_blood_pressure(systolic: int, diastolic: int) -> str:
    """Classifies blood pressure according to American Heart Association criteria."""
    if systolic < 120 and diastolic < 80:
        return "Normal"
    elif 120 <= systolic <= 129 and diastolic < 80:
        return "Elevated"
    elif (130 <= systolic <= 139) or (80 <= diastolic <= 89):
        return "Hypertension Stage 1"
    elif (systolic >= 180) or (diastolic >= 120):
        return "Hypertensive Crisis"
    elif (systolic >= 140) or (diastolic >= 90):
        return "Hypertension Stage 2"
    elif systolic < 90 or diastolic < 60:
        return "Hypotension"
    return "Borderline"


def evaluate_heart_rate(hr: int) -> str:
    """Classifies resting heart rate."""
    if hr < 60:
        return "Bradycardia"
    elif 60 <= hr <= 100:
        return "Normal"
    elif 101 <= hr <= 120:
        return "Elevated"
    else:
        return "Tachycardia"


def evaluate_spo2(spo2: float) -> str:
    """Classifies peripheral oxygen saturation."""
    if spo2 >= 95.0:
        return "Optimal"
    elif 90.0 <= spo2 < 95.0:
        return "Low (Mild Hypoxemia)"
    else:
        return "Critical (Hypoxia)"


def evaluate_glucose(glucose: float) -> str:
    """Classifies fasting / random blood glucose."""
    if glucose < 70.0:
        return "Hypoglycemia"
    elif 70.0 <= glucose <= 99.0:
        return "Normal Fasting"
    elif 100.0 <= glucose <= 125.0:
        return "Impaired Glucose (Prediabetes range)"
    else:
        return "Elevated Glucose (Hyperglycemia range)"


def evaluate_temperature(temp: float) -> str:
    """Classifies body temperature in Celsius."""
    if temp < 35.5:
        return "Hypothermia"
    elif 35.5 <= temp <= 37.3:
        return "Normal"
    elif 37.4 <= temp <= 38.0:
        return "Low-Grade Fever"
    else:
        return "Fever"


def evaluate_sleep(hours: float) -> str:
    """Classifies nightly sleep duration."""
    if hours < 5.0:
        return "Severely Insufficient"
    elif 5.0 <= hours < 7.0:
        return "Insufficient"
    elif 7.0 <= hours <= 9.0:
        return "Optimal"
    else:
        return "Excessive"


def evaluate_physical_activity(activity: str) -> str:
    """Standardizes and classifies daily physical activity."""
    cleaned = activity.strip().capitalize()
    if cleaned in ["Sedentary", "Inactive", "None"]:
        return "Sedentary"
    elif cleaned in ["Light", "Low"]:
        return "Light"
    elif cleaned in ["Moderate", "Medium"]:
        return "Moderate"
    elif cleaned in ["Active", "High", "Very active"]:
        return "Active"
    return cleaned or "Moderate"


def run_health_analysis(record_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Executes multi-parameter intelligent analysis.
    Evaluates individual parameters and cross-references them for multi-system patterns.
    """
    height = float(record_data.get("height", 170))
    weight = float(record_data.get("weight", 70))
    systolic_bp = int(record_data.get("systolic_bp", 120))
    diastolic_bp = int(record_data.get("diastolic_bp", 80))
    heart_rate = int(record_data.get("heart_rate", 72))
    spo2 = float(record_data.get("spo2", 98))
    blood_glucose = float(record_data.get("blood_glucose", 90))
    temperature = float(record_data.get("temperature", 36.8))
    sleep_hours = float(record_data.get("sleep_hours", 7.5))
    physical_activity = str(record_data.get("physical_activity", "Moderate"))

    # Individual parameter assessment
    bmi, bmi_status = calculate_bmi(weight, height)
    bp_status = evaluate_blood_pressure(systolic_bp, diastolic_bp)
    hr_status = evaluate_heart_rate(heart_rate)
    spo2_status = evaluate_spo2(spo2)
    glucose_status = evaluate_glucose(blood_glucose)
    temp_status = evaluate_temperature(temperature)
    sleep_status = evaluate_sleep(sleep_hours)
    activity_status = evaluate_physical_activity(physical_activity)

    # Detect parameters requiring attention
    attention_params: List[str] = []

    if bmi_status not in ["Normal"]:
        attention_params.append(f"BMI ({bmi} - {bmi_status})")
    if bp_status not in ["Normal"]:
        attention_params.append(f"Blood Pressure ({systolic_bp}/{diastolic_bp} mmHg - {bp_status})")
    if hr_status not in ["Normal"]:
        attention_params.append(f"Heart Rate ({heart_rate} bpm - {hr_status})")
    if spo2_status not in ["Optimal"]:
        attention_params.append(f"Oxygen Saturation ({spo2}% - {spo2_status})")
    if glucose_status not in ["Normal Fasting"]:
        attention_params.append(f"Blood Glucose ({blood_glucose} mg/dL - {glucose_status})")
    if temp_status not in ["Normal"]:
        attention_params.append(f"Temperature ({temperature}°C - {temp_status})")
    if sleep_status not in ["Optimal"]:
        attention_params.append(f"Sleep Duration ({sleep_hours} hrs - {sleep_status})")
    if activity_status in ["Sedentary", "Light"]:
        attention_params.append(f"Physical Activity ({activity_status})")

    # Multi-parameter cross-system correlation & risk weighting
    high_risk_flags = 0
    moderate_risk_flags = 0

    if "Hypertensive Crisis" in bp_status or "Stage 2" in bp_status:
        high_risk_flags += 2
    elif "Stage 1" in bp_status or "Elevated" in bp_status:
        moderate_risk_flags += 1

    if "Critical" in spo2_status:
        high_risk_flags += 2
    elif "Low" in spo2_status:
        moderate_risk_flags += 1

    if "Hyperglycemia" in glucose_status or blood_glucose >= 140:
        high_risk_flags += 2
    elif "Prediabetes" in glucose_status or blood_glucose < 70:
        moderate_risk_flags += 1

    if "Tachycardia" in hr_status:
        high_risk_flags += 1
    elif "Elevated" in hr_status or "Bradycardia" in hr_status:
        moderate_risk_flags += 1

    if "Obese" in bmi_status:
        moderate_risk_flags += 1
    elif "Overweight" in bmi_status:
        moderate_risk_flags += 1

    if "Fever" in temp_status:
        moderate_risk_flags += 1

    if "Severely Insufficient" in sleep_status:
        moderate_risk_flags += 1

    # Multi-parameter clustering recognition
    clusters_detected = []

    # 1. Cardiometabolic Cluster
    if (bmi >= 25.0) and (systolic_bp >= 130 or diastolic_bp >= 85) and (blood_glucose >= 100):
        clusters_detected.append("Cardiometabolic Risk Pattern (correlated elevated BMI, blood pressure, and glucose levels)")

    # 2. Cardiorespiratory Stress Cluster
    if (spo2 < 95.0) and (heart_rate > 90):
        clusters_detected.append("Cardiorespiratory Stress Pattern (suboptimal oxygen saturation paired with elevated resting pulse)")

    # 3. Rest & Recovery Deficit Cluster
    if (sleep_hours < 6.0) and (heart_rate > 85 or systolic_bp >= 130):
        clusters_detected.append("Autonomic Recovery Deficit (insufficient sleep correlating with elevated hemodynamic tone)")

    # 4. Metabolic-Sedentary Synergism
    if (activity_status == "Sedentary") and (bmi >= 27.0 or blood_glucose >= 110):
        clusters_detected.append("Physical Inactivity & Metabolic Vulnerability Synergy")

    # Determine overall status
    if high_risk_flags >= 2 or len(clusters_detected) >= 2 or spo2 < 90 or systolic_bp >= 180:
        overall_status = "High Risk / Medical Review Advised"
    elif high_risk_flags == 1 or moderate_risk_flags >= 2 or len(clusters_detected) == 1:
        overall_status = "Moderate Risk / Attention Needed"
    elif moderate_risk_flags == 1 or len(attention_params) in [1, 2]:
        overall_status = "Mild Concern / Monitoring Advised"
    else:
        overall_status = "Optimal Health"

    # Construct comprehensive narrative summary
    summary_parts = []
    if overall_status == "Optimal Health":
        summary_parts.append(
            "All vital and biometric parameters demonstrate excellent equilibrium within target reference ranges. "
            "Cardiovascular metrics, metabolic indicators, and lifestyle factors reflect positive overall wellness."
        )
    else:
        summary_parts.append(
            f"Multi-parameter assessment indicates {overall_status.lower()}. "
            f"A total of {len(attention_params)} parameter(s) currently sit outside standard reference intervals."
        )

    if clusters_detected:
        summary_parts.append("Key cross-parameter patterns identified:")
        for cluster in clusters_detected:
            summary_parts.append(f"• {cluster}.")

    if attention_params:
        summary_parts.append(
            f"Primary parameters requiring attention: {', '.join(attention_params)}."
        )

    summary_text = " ".join(summary_parts)

    # Formulate evidence-based actionable lifestyle suggestions
    suggestions: List[str] = []

    if bmi_status in ["Overweight", "Obese Class I", "Obese Class II+"]:
        suggestions.append(
            "Nutrition & Caloric Balance: Prioritize whole-food, fiber-rich meals with lean proteins. Moderately reduce processed carbohydrates and refined sugars."
        )
    elif bmi_status == "Underweight":
        suggestions.append(
            "Nutritional Density: Increase caloric intake using nutrient-dense foods (nuts, avocados, whole grains, and healthy fats)."
        )

    if bp_status not in ["Normal"]:
        suggestions.append(
            "Cardiovascular Care: Restrict sodium intake to under 2,000 mg/day, practice regular aerobic conditioning, and monitor blood pressure at consistent morning intervals."
        )

    if glucose_status not in ["Normal Fasting"]:
        suggestions.append(
            "Glycemic Control: Emphasize low glycemic-index complex carbohydrates, maintain consistent meal timing, and avoid sugary beverages."
        )

    if hr_status in ["Elevated", "Tachycardia"]:
        suggestions.append(
            "Pulse Regulation: Minimize stimulants (caffeine, nicotine), ensure adequate daily hydration (2.5-3L water), and integrate diaphragmatic breathing exercises."
        )

    if spo2_status not in ["Optimal"]:
        suggestions.append(
            "Respiratory Observation: Ensure proper ventilation, avoid respiratory irritants, and seek immediate healthcare evaluation if shortness of breath occurs."
        )

    if temp_status in ["Low-Grade Fever", "Fever"]:
        suggestions.append(
            "Thermal Monitoring: Rest, stay thoroughly hydrated with electrolyte fluids, and track body temperature every 4 to 6 hours."
        )

    if sleep_status in ["Insufficient", "Severely Insufficient"]:
        suggestions.append(
            "Sleep Hygiene: Establish a consistent sleep schedule (7-9 hours), dim blue-light screens 60 minutes before bed, and ensure a cool, quiet sleeping environment."
        )

    if activity_status in ["Sedentary", "Light"]:
        suggestions.append(
            "Active Living: Target at least 150 minutes of moderate-intensity aerobic physical activity per week (such as brisk walking, cycling, or swimming)."
        )

    if not suggestions:
        suggestions.append(
            "Sustained Wellness: Continue current balanced dietary and exercise regimens, stay well-hydrated, and maintain annual preventive health check-ups."
        )

    return {
        "bmi": bmi,
        "bmi_status": bmi_status,
        "bp_status": bp_status,
        "heart_rate_status": hr_status,
        "spo2_status": spo2_status,
        "glucose_status": glucose_status,
        "temperature_status": temp_status,
        "sleep_status": sleep_status,
        "activity_status": activity_status,
        "overall_status": overall_status,
        "contributing_parameters": attention_params,
        "summary": summary_text,
        "suggestions": suggestions,
        "disclaimer": MEDICAL_DISCLAIMER
    }
