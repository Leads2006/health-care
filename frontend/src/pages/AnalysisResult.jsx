import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Activity, 
  FileText, 
  TrendingUp, 
  PlusCircle, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Calendar,
  Sparkles,
  RefreshCw,
  Heart,
  Weight,
  Thermometer,
  Moon,
  Zap,
  ShieldAlert
} from 'lucide-react';
import { healthService } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import MedicalDisclaimerBanner from '../components/MedicalDisclaimerBanner';

export const AnalysisResult = () => {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rerunning, setRerunning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRecordAndAnalysis();
  }, [id]);

  const fetchRecordAndAnalysis = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await healthService.getRecord(id);
      setRecord(data);
    } catch (err) {
      console.error('Error fetching record analysis:', err);
      setError('Unable to load analysis report. Please verify record ID and credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRerun = async () => {
    setRerunning(true);
    try {
      const updatedAnalysis = await healthService.rerunAnalysis(id);
      setRecord((prev) => ({ ...prev, analysis: updatedAnalysis }));
    } catch (err) {
      console.error('Error re-running analysis:', err);
    } finally {
      setRerunning(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
        <div style={{ width: '45px', height: '45px', border: '3px solid rgba(6, 182, 212, 0.2)', borderTop: '3px solid #06b6d4', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: '#94a3b8' }}>Generating clinical analysis report...</p>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', maxWidth: '600px', margin: '2rem auto' }}>
        <AlertTriangle size={48} color="#f43f5e" style={{ marginBottom: '1rem' }} />
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Analysis Not Found</h2>
        <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>{error || 'This health record does not exist or access is restricted.'}</p>
        <Link to="/dashboard" className="btn btn-primary">Return to Dashboard</Link>
      </div>
    );
  }

  const analysis = record.analysis;
  const isOptimal = analysis?.overall_status?.toLowerCase().includes('optimal') || analysis?.overall_status?.toLowerCase().includes('normal');
  const isHighRisk = analysis?.overall_status?.toLowerCase().includes('high') || analysis?.overall_status?.toLowerCase().includes('crisis');

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Top Header & Actions Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Clinical Report #{record.id}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#64748b', fontSize: '0.8rem' }}>
              <Clock size={13} />
              {new Date(record.created_at).toLocaleString()}
            </span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Multi-Parameter Health Analysis</h1>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            onClick={handleRerun}
            disabled={rerunning}
            className="btn btn-secondary btn-sm"
            title="Re-run analysis engine"
          >
            <RefreshCw size={15} className={rerunning ? 'animate-spin' : ''} />
            <span>{rerunning ? 'Recalculating...' : 'Re-run Engine'}</span>
          </button>
          <Link to={`/report/${record.id}`} className="btn btn-primary btn-sm">
            <FileText size={15} />
            <span>Download Official PDF</span>
          </Link>
          <Link to="/trends" className="btn btn-secondary btn-sm">
            <TrendingUp size={15} />
            <span>View in Trends</span>
          </Link>
        </div>
      </div>

      {/* Hero Assessment Card */}
      <div
        className="glass-card"
        style={{
          padding: '2rem',
          borderLeft: `6px solid ${isOptimal ? '#10b981' : isHighRisk ? '#f43f5e' : '#f59e0b'}`,
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(30, 41, 59, 0.7))',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
              Integrated Health Index
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.25rem' }}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{analysis?.overall_status}</h2>
              <StatusBadge status={analysis?.overall_status} />
            </div>
          </div>
        </div>

        {/* Narrative Clinical Summary */}
        <div
          style={{
            padding: '1.25rem',
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
            borderRadius: '12px',
            border: '1px solid rgba(148, 163, 184, 0.1)',
            marginBottom: '1.5rem',
          }}
        >
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#38bdf8', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sparkles size={16} />
            Clinical Synthesis & Correlation
          </h3>
          <p style={{ color: '#e2e8f0', fontSize: '0.95rem', lineHeight: 1.6 }}>
            {analysis?.summary}
          </p>
        </div>

        {/* Parameters Requiring Attention Alert Block */}
        {analysis?.contributing_parameters?.length > 0 ? (
          <div
            style={{
              padding: '1rem 1.25rem',
              backgroundColor: 'rgba(245, 158, 11, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f59e0b', fontWeight: 600, fontSize: '0.9rem' }}>
              <ShieldAlert size={18} />
              <span>Biomarkers Requiring Clinical Attention ({analysis.contributing_parameters.length})</span>
            </div>
            <ul style={{ paddingLeft: '1.5rem', color: '#fbbf24', fontSize: '0.88rem', lineHeight: 1.5 }}>
              {analysis.contributing_parameters.map((param, idx) => (
                <li key={idx}>{param}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div
            style={{
              padding: '0.85rem 1.25rem',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              color: '#34d399',
              fontSize: '0.9rem',
            }}
          >
            <CheckCircle2 size={18} />
            <span>All monitored physiological indicators sit within healthy clinical ranges.</span>
          </div>
        )}
      </div>

      {/* Parameter Matrix Table */}
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>
          Individual Parameter Breakdown
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.15)', textAlign: 'left', color: '#94a3b8' }}>
                <th style={{ padding: '0.85rem' }}>Parameter</th>
                <th style={{ padding: '0.85rem' }}>Measured Value</th>
                <th style={{ padding: '0.85rem' }}>Clinical Reference</th>
                <th style={{ padding: '0.85rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {/* BMI */}
              <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.08)' }}>
                <td style={{ padding: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
                  Body Mass Index (BMI)
                </td>
                <td style={{ padding: '0.85rem' }}>
                  {analysis?.bmi} kg/m² ({record.weight} kg, {record.height} cm)
                </td>
                <td style={{ padding: '0.85rem', color: '#64748b' }}>18.5 – 24.9 kg/m²</td>
                <td style={{ padding: '0.85rem' }}>
                  <StatusBadge status={analysis?.bmi_status} size="sm" />
                </td>
              </tr>

              {/* BP */}
              <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.08)' }}>
                <td style={{ padding: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
                  Blood Pressure
                </td>
                <td style={{ padding: '0.85rem' }}>
                  {record.systolic_bp} / {record.diastolic_bp} mmHg
                </td>
                <td style={{ padding: '0.85rem', color: '#64748b' }}>&lt; 120 / &lt; 80 mmHg</td>
                <td style={{ padding: '0.85rem' }}>
                  <StatusBadge status={analysis?.bp_status} size="sm" />
                </td>
              </tr>

              {/* Heart Rate */}
              <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.08)' }}>
                <td style={{ padding: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
                  Resting Heart Rate
                </td>
                <td style={{ padding: '0.85rem' }}>{record.heart_rate} bpm</td>
                <td style={{ padding: '0.85rem', color: '#64748b' }}>60 – 100 bpm</td>
                <td style={{ padding: '0.85rem' }}>
                  <StatusBadge status={analysis?.heart_rate_status} size="sm" />
                </td>
              </tr>

              {/* SpO2 */}
              <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.08)' }}>
                <td style={{ padding: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
                  Oxygen Saturation (SpO2)
                </td>
                <td style={{ padding: '0.85rem' }}>{record.spo2} %</td>
                <td style={{ padding: '0.85rem', color: '#64748b' }}>95 – 100 %</td>
                <td style={{ padding: '0.85rem' }}>
                  <StatusBadge status={analysis?.spo2_status} size="sm" />
                </td>
              </tr>

              {/* Glucose */}
              <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.08)' }}>
                <td style={{ padding: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
                  Blood Glucose
                </td>
                <td style={{ padding: '0.85rem' }}>{record.blood_glucose} mg/dL</td>
                <td style={{ padding: '0.85rem', color: '#64748b' }}>70 – 99 mg/dL (Fasting)</td>
                <td style={{ padding: '0.85rem' }}>
                  <StatusBadge status={analysis?.glucose_status} size="sm" />
                </td>
              </tr>

              {/* Temp */}
              <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.08)' }}>
                <td style={{ padding: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
                  Body Temperature
                </td>
                <td style={{ padding: '0.85rem' }}>{record.temperature} °C</td>
                <td style={{ padding: '0.85rem', color: '#64748b' }}>36.1 – 37.2 °C</td>
                <td style={{ padding: '0.85rem' }}>
                  <StatusBadge status={analysis?.temperature_status} size="sm" />
                </td>
              </tr>

              {/* Sleep */}
              <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.08)' }}>
                <td style={{ padding: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
                  Sleep Duration
                </td>
                <td style={{ padding: '0.85rem' }}>{record.sleep_hours} hrs</td>
                <td style={{ padding: '0.85rem', color: '#64748b' }}>7.0 – 9.0 hrs</td>
                <td style={{ padding: '0.85rem' }}>
                  <StatusBadge status={analysis?.sleep_status} size="sm" />
                </td>
              </tr>

              {/* Physical Activity */}
              <tr>
                <td style={{ padding: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
                  Physical Activity
                </td>
                <td style={{ padding: '0.85rem' }}>{record.physical_activity}</td>
                <td style={{ padding: '0.85rem', color: '#64748b' }}>Moderate / Active</td>
                <td style={{ padding: '0.85rem' }}>
                  <StatusBadge status={analysis?.activity_status} size="sm" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Actionable Suggestions */}
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={20} color="#10b981" />
          <span>Actionable Lifestyle & Preventive Suggestions</span>
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {analysis?.suggestions?.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                gap: '0.85rem',
                padding: '0.85rem 1rem',
                backgroundColor: 'rgba(30, 41, 59, 0.4)',
                borderRadius: '8px',
                border: '1px solid rgba(148, 163, 184, 0.08)',
              }}
            >
              <div
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(6, 182, 212, 0.15)',
                  color: '#06b6d4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {index + 1}
              </div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                {item}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Action Card */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <Link to="/health-entry" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>Record Another Check-In</span>
        </Link>
        <Link to="/history" className="btn btn-secondary">
          <span>View All Past Records</span>
        </Link>
      </div>

      <MedicalDisclaimerBanner />
    </div>
  );
};

export default AnalysisResult;
