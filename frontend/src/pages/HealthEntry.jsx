import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PlusCircle, 
  Weight, 
  Heart, 
  Thermometer, 
  Moon, 
  Zap, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  Activity 
} from 'lucide-react';
import { healthService } from '../services/api';
import useAuth from '../hooks/useAuth';
import MedicalDisclaimerBanner from '../components/MedicalDisclaimerBanner';

export const HealthEntry = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    height: '172',
    weight: '68',
    systolic_bp: '120',
    diastolic_bp: '80',
    heart_rate: '72',
    spo2: '98',
    blood_glucose: '92',
    temperature: '36.8',
    sleep_hours: '7.5',
    physical_activity: 'Moderate',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [calculatedBmi, setCalculatedBmi] = useState(null);

  // Calculate live BMI preview on the client side
  useEffect(() => {
    const h = parseFloat(formData.height);
    const w = parseFloat(formData.weight);
    if (h > 50 && w > 20) {
      const h_m = h / 100;
      const bmi = (w / (h_m * h_m)).toFixed(1);
      setCalculatedBmi(bmi);
    } else {
      setCalculatedBmi(null);
    }
  }, [formData.height, formData.weight]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for that field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const height = parseFloat(formData.height);
    if (isNaN(height) || height < 60 || height > 260) {
      newErrors.height = 'Enter a valid height between 60 cm and 260 cm.';
    }

    const weight = parseFloat(formData.weight);
    if (isNaN(weight) || weight < 20 || weight > 300) {
      newErrors.weight = 'Enter a valid weight between 20 kg and 300 kg.';
    }

    const sys = parseInt(formData.systolic_bp, 10);
    if (isNaN(sys) || sys < 70 || sys > 240) {
      newErrors.systolic_bp = 'Systolic BP must be between 70 and 240 mmHg.';
    }

    const dia = parseInt(formData.diastolic_bp, 10);
    if (isNaN(dia) || dia < 40 || dia > 150) {
      newErrors.diastolic_bp = 'Diastolic BP must be between 40 and 150 mmHg.';
    }

    if (!isNaN(sys) && !isNaN(dia) && dia >= sys) {
      newErrors.diastolic_bp = 'Diastolic BP must be lower than Systolic BP.';
    }

    const hr = parseInt(formData.heart_rate, 10);
    if (isNaN(hr) || hr < 35 || hr > 220) {
      newErrors.heart_rate = 'Heart rate must be between 35 and 220 bpm.';
    }

    const spo2 = parseFloat(formData.spo2);
    if (isNaN(spo2) || spo2 < 50 || spo2 > 100) {
      newErrors.spo2 = 'SpO2 saturation must be between 50% and 100%.';
    }

    const glucose = parseFloat(formData.blood_glucose);
    if (isNaN(glucose) || glucose < 40 || glucose > 500) {
      newErrors.blood_glucose = 'Glucose must be between 40 and 500 mg/dL.';
    }

    const temp = parseFloat(formData.temperature);
    if (isNaN(temp) || temp < 33.0 || temp > 43.0) {
      newErrors.temperature = 'Temperature must be between 33.0°C and 43.0°C.';
    }

    const sleep = parseFloat(formData.sleep_hours);
    if (isNaN(sleep) || sleep < 0 || sleep > 24) {
      newErrors.sleep_hours = 'Sleep hours must be between 0 and 24 hours.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        height: parseFloat(formData.height),
        weight: parseFloat(formData.weight),
        systolic_bp: parseInt(formData.systolic_bp, 10),
        diastolic_bp: parseInt(formData.diastolic_bp, 10),
        heart_rate: parseInt(formData.heart_rate, 10),
        spo2: parseFloat(formData.spo2),
        blood_glucose: parseFloat(formData.blood_glucose),
        temperature: parseFloat(formData.temperature),
        sleep_hours: parseFloat(formData.sleep_hours),
        physical_activity: formData.physical_activity,
      };

      const res = await healthService.createRecord(payload);
      // Navigate to detailed analysis page
      navigate(`/analysis/${res.id}`);
    } catch (err) {
      console.error('Submission error:', err);
      const msg = err.response?.data?.detail || 'Failed to submit health record. Please verify server connection.';
      setErrors((prev) => ({ ...prev, server: msg }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick preset loader for demonstrations
  const loadPreset = (preset) => {
    if (preset === 'normal') {
      setFormData({
        height: '172',
        weight: '68',
        systolic_bp: '118',
        diastolic_bp: '78',
        heart_rate: '72',
        spo2: '98.5',
        blood_glucose: '90',
        temperature: '36.7',
        sleep_hours: '8.0',
        physical_activity: 'Active',
      });
    } else if (preset === 'hypertensive') {
      setFormData({
        height: '170',
        weight: '86',
        systolic_bp: '144',
        diastolic_bp: '92',
        heart_rate: '88',
        spo2: '96.0',
        blood_glucose: '115',
        temperature: '36.8',
        sleep_hours: '5.5',
        physical_activity: 'Sedentary',
      });
    } else if (preset === 'high_risk') {
      setFormData({
        height: '165',
        weight: '98',
        systolic_bp: '160',
        diastolic_bp: '100',
        heart_rate: '105',
        spo2: '92.0',
        blood_glucose: '158',
        temperature: '37.8',
        sleep_hours: '4.5',
        physical_activity: 'Sedentary',
      });
    }
    setErrors({});
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Record Health Parameters</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            Enter biometric and physiological data for instant multi-parameter clinical analysis
          </p>
        </div>

        {/* Demo preset switcher */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.65rem',
            backgroundColor: 'rgba(30, 41, 59, 0.6)',
            borderRadius: '10px',
            border: '1px solid rgba(148, 163, 184, 0.15)',
          }}
        >
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', marginRight: '0.25rem' }}>Presets:</span>
          <button
            type="button"
            onClick={() => loadPreset('normal')}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
          >
            Optimal
          </button>
          <button
            type="button"
            onClick={() => loadPreset('hypertensive')}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
          >
            Elevated BP
          </button>
          <button
            type="button"
            onClick={() => loadPreset('high_risk')}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
          >
            High Risk
          </button>
        </div>
      </div>

      {errors.server && (
        <div
          style={{
            padding: '1rem',
            backgroundColor: 'rgba(244, 63, 94, 0.12)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            borderRadius: '10px',
            color: '#fb7185',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <AlertCircle size={20} />
          <span>{errors.server}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Section 1: Anthropometrics */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4' }}>
                <Weight size={20} />
              </div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>1. Body Metrics & Height</h2>
            </div>
            {calculatedBmi && (
              <span style={{ fontSize: '0.85rem', color: '#06b6d4', fontWeight: 600 }}>
                Live BMI Estimate: {calculatedBmi} kg/m²
              </span>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="height">
                Height (cm) <span className="form-hint">Ref: 150-195 cm</span>
              </label>
              <input
                id="height"
                name="height"
                type="number"
                step="0.1"
                required
                value={formData.height}
                onChange={handleChange}
                placeholder="172.0"
                className="form-input"
              />
              {errors.height && <span className="form-error">{errors.height}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="weight">
                Weight (kg) <span className="form-hint">Ref: 50-100 kg</span>
              </label>
              <input
                id="weight"
                name="weight"
                type="number"
                step="0.1"
                required
                value={formData.weight}
                onChange={handleChange}
                placeholder="68.0"
                className="form-input"
              />
              {errors.weight && <span className="form-error">{errors.weight}</span>}
            </div>
          </div>
        </div>

        {/* Section 2: Cardiovascular */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
            <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e' }}>
              <Heart size={20} />
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>2. Cardiovascular Parameters</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="systolic_bp">
                Systolic BP (mmHg) <span className="form-hint">Optimal &lt; 120</span>
              </label>
              <input
                id="systolic_bp"
                name="systolic_bp"
                type="number"
                required
                value={formData.systolic_bp}
                onChange={handleChange}
                placeholder="120"
                className="form-input"
              />
              {errors.systolic_bp && <span className="form-error">{errors.systolic_bp}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="diastolic_bp">
                Diastolic BP (mmHg) <span className="form-hint">Optimal &lt; 80</span>
              </label>
              <input
                id="diastolic_bp"
                name="diastolic_bp"
                type="number"
                required
                value={formData.diastolic_bp}
                onChange={handleChange}
                placeholder="80"
                className="form-input"
              />
              {errors.diastolic_bp && <span className="form-error">{errors.diastolic_bp}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="heart_rate">
                Resting Pulse (bpm) <span className="form-hint">Target: 60-100</span>
              </label>
              <input
                id="heart_rate"
                name="heart_rate"
                type="number"
                required
                value={formData.heart_rate}
                onChange={handleChange}
                placeholder="72"
                className="form-input"
              />
              {errors.heart_rate && <span className="form-error">{errors.heart_rate}</span>}
            </div>
          </div>
        </div>

        {/* Section 3: Clinical Vitals */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
            <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
              <Zap size={20} />
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>3. Clinical Oxygenation & Glycemic Metrics</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="spo2">
                Blood Oxygen (SpO2 %) <span className="form-hint">Optimal: 95-100%</span>
              </label>
              <input
                id="spo2"
                name="spo2"
                type="number"
                step="0.1"
                required
                value={formData.spo2}
                onChange={handleChange}
                placeholder="98.0"
                className="form-input"
              />
              {errors.spo2 && <span className="form-error">{errors.spo2}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="blood_glucose">
                Blood Glucose (mg/dL) <span className="form-hint">Fasting: 70-99</span>
              </label>
              <input
                id="blood_glucose"
                name="blood_glucose"
                type="number"
                step="0.1"
                required
                value={formData.blood_glucose}
                onChange={handleChange}
                placeholder="92.0"
                className="form-input"
              />
              {errors.blood_glucose && <span className="form-error">{errors.blood_glucose}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="temperature">
                Temperature (°C) <span className="form-hint">Norm: 36.1-37.2°C</span>
              </label>
              <input
                id="temperature"
                name="temperature"
                type="number"
                step="0.1"
                required
                value={formData.temperature}
                onChange={handleChange}
                placeholder="36.8"
                className="form-input"
              />
              {errors.temperature && <span className="form-error">{errors.temperature}</span>}
            </div>
          </div>
        </div>

        {/* Section 4: Lifestyle & Sleep */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
            <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
              <Moon size={20} />
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>4. Sleep & Physical Lifestyle</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="sleep_hours">
                Sleep Duration (Hours) <span className="form-hint">Target: 7-9 hrs</span>
              </label>
              <input
                id="sleep_hours"
                name="sleep_hours"
                type="number"
                step="0.5"
                required
                value={formData.sleep_hours}
                onChange={handleChange}
                placeholder="7.5"
                className="form-input"
              />
              {errors.sleep_hours && <span className="form-error">{errors.sleep_hours}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="physical_activity">
                Physical Activity Level
              </label>
              <select
                id="physical_activity"
                name="physical_activity"
                value={formData.physical_activity}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Sedentary">Sedentary (Little to no daily exercise)</option>
                <option value="Light">Light (Light walking or gentle exercise 1-3 days/wk)</option>
                <option value="Moderate">Moderate (Moderate exercise 3-5 days/wk)</option>
                <option value="Active">Active (Intense exercise 6-7 days/wk)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{ padding: '0.85rem 2.5rem', fontSize: '1.05rem' }}
          >
            <Activity size={18} />
            <span>{isSubmitting ? 'Analyzing Biomarkers...' : 'Submit & Run Intelligent Analysis'}</span>
          </button>
        </div>
      </form>

      <MedicalDisclaimerBanner />
    </div>
  );
};

export default HealthEntry;
