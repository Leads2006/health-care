import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Activity, 
  Weight, 
  Thermometer, 
  Moon, 
  Zap, 
  PlusCircle, 
  TrendingUp, 
  FileText, 
  ArrowRight,
  AlertTriangle,
  Clock,
  Sparkles
} from 'lucide-react';
import { healthService } from '../services/api';
import useAuth from '../hooks/useAuth';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import MedicalDisclaimerBanner from '../components/MedicalDisclaimerBanner';

export const Dashboard = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await healthService.getRecords();
      setRecords(data);
    } catch (err) {
      console.error('Error fetching dashboard records:', err);
      setError('Unable to load clinical records. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const latestRecord = records.length > 0 ? records[0] : null;
  const analysis = latestRecord?.analysis;

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
        <div style={{ width: '45px', height: '45px', border: '3px solid rgba(6, 182, 212, 0.2)', borderTop: '3px solid #06b6d4', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: '#94a3b8' }}>Loading clinical health parameters...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Top Welcome Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>
            Hello, {user?.name?.split(' ')[0] || 'Patient'}
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            Biomarker surveillance and multi-parameter health analytics overview
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/health-entry" className="btn btn-primary">
            <PlusCircle size={18} />
            <span>New Assessment</span>
          </Link>
          <Link to="/trends" className="btn btn-secondary">
            <TrendingUp size={18} />
            <span>View Trends</span>
          </Link>
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: '1rem',
            backgroundColor: 'rgba(244, 63, 94, 0.12)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            borderRadius: '12px',
            color: '#fb7185',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <AlertTriangle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Empty State when no records exist */}
      {!latestRecord ? (
        <div
          className="glass-card"
          style={{
            padding: '3.5rem 2rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1.25rem',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              backgroundColor: 'rgba(6, 182, 212, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#06b6d4',
            }}
          >
            <Activity size={32} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>No Health Records Yet</h2>
            <p style={{ color: '#94a3b8', maxWidth: '480px', margin: '0 auto', fontSize: '0.95rem' }}>
              Begin by submitting your current vital measurements and lifestyle factors. Our intelligent engine
              will compute your BMI, analyze parameter correlation, and generate risk assessments.
            </p>
          </div>
          <Link to="/health-entry" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            <PlusCircle size={18} />
            <span>Record Your First Parameters</span>
          </Link>
        </div>
      ) : (
        <>
          {/* Overall Health Status Hero Banner */}
          <div
            className="glass-card"
            style={{
              padding: '1.75rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.5rem',
              borderLeft: `5px solid ${
                analysis?.overall_status?.toLowerCase().includes('optimal') || analysis?.overall_status?.toLowerCase().includes('normal')
                  ? '#10b981'
                  : analysis?.overall_status?.toLowerCase().includes('high') || analysis?.overall_status?.toLowerCase().includes('severe')
                  ? '#f43f5e'
                  : '#f59e0b'
              }`,
            }}
          >
            <div style={{ maxWidth: '720px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Latest Multi-Parameter Assessment
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#64748b', fontSize: '0.8rem' }}>
                  <Clock size={13} />
                  {new Date(latestRecord.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
                  Overall Status:
                </h2>
                <StatusBadge status={analysis?.overall_status || 'Assessment Ready'} />
              </div>

              <p style={{ color: '#cbd5e1', fontSize: '0.92rem', lineHeight: 1.5 }}>
                {analysis?.summary || 'Analysis computed across 8 key physiological vitals.'}
              </p>

              {analysis?.contributing_parameters?.length > 0 && (
                <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.82rem', color: '#f59e0b', fontWeight: 600 }}>
                    Parameters Requiring Attention:
                  </span>
                  {analysis.contributing_parameters.map((item, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: '0.78rem',
                        backgroundColor: 'rgba(245, 158, 11, 0.15)',
                        color: '#fbbf24',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                        borderRadius: '6px',
                        padding: '0.2rem 0.5rem',
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '180px' }}>
              <Link to={`/analysis/${latestRecord.id}`} className="btn btn-primary" style={{ width: '100%' }}>
                <span>View Full Analysis</span>
                <ArrowRight size={16} />
              </Link>
              <Link to={`/report/${latestRecord.id}`} className="btn btn-secondary" style={{ width: '100%' }}>
                <FileText size={16} />
                <span>Clinical PDF Report</span>
              </Link>
            </div>
          </div>

          {/* Real-time Physiological Vitals Grid */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Biomarkers & Vitals Overview</h2>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>8 Parameters Evaluated</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1rem',
              }}
            >
              {/* BMI */}
              <StatCard
                icon={Weight}
                title="Body Mass Index (BMI)"
                value={analysis?.bmi || '--'}
                unit="kg/m²"
                status={analysis?.bmi_status}
                reference="18.5 – 24.9 kg/m²"
                color="#06b6d4"
              />

              {/* Blood Pressure */}
              <StatCard
                icon={Heart}
                title="Blood Pressure (BP)"
                value={`${latestRecord.systolic_bp}/${latestRecord.diastolic_bp}`}
                unit="mmHg"
                status={analysis?.bp_status}
                reference="< 120 / < 80 mmHg"
                color="#f43f5e"
              />

              {/* Heart Rate */}
              <StatCard
                icon={Activity}
                title="Resting Heart Rate"
                value={latestRecord.heart_rate}
                unit="bpm"
                status={analysis?.heart_rate_status}
                reference="60 – 100 bpm"
                color="#ec4899"
              />

              {/* Oxygen Saturation */}
              <StatCard
                icon={Zap}
                title="Oxygen Saturation (SpO2)"
                value={latestRecord.spo2}
                unit="%"
                status={analysis?.spo2_status}
                reference="95 – 100 %"
                color="#38bdf8"
              />

              {/* Blood Glucose */}
              <StatCard
                icon={Sparkles}
                title="Blood Glucose"
                value={latestRecord.blood_glucose}
                unit="mg/dL"
                status={analysis?.glucose_status}
                reference="70 – 99 mg/dL (Fasting)"
                color="#8b5cf6"
              />

              {/* Body Temperature */}
              <StatCard
                icon={Thermometer}
                title="Body Temperature"
                value={latestRecord.temperature}
                unit="°C"
                status={analysis?.temperature_status}
                reference="36.1 – 37.2 °C"
                color="#f59e0b"
              />

              {/* Sleep Duration */}
              <StatCard
                icon={Moon}
                title="Sleep Duration"
                value={latestRecord.sleep_hours}
                unit="hrs/night"
                status={analysis?.sleep_status}
                reference="7.0 – 9.0 hrs"
                color="#6366f1"
              />

              {/* Physical Activity */}
              <StatCard
                icon={Activity}
                title="Physical Activity"
                value={latestRecord.physical_activity}
                unit=""
                status={analysis?.activity_status}
                reference="Moderate / Active"
                color="#10b981"
              />
            </div>
          </div>

          {/* Recent Records Mini Table */}
          {records.length > 1 && (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Recent Check-in Submissions</h3>
                <Link to="/history" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span>View All ({records.length})</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.12)', textAlign: 'left', color: '#94a3b8' }}>
                      <th style={{ padding: '0.75rem' }}>Date</th>
                      <th style={{ padding: '0.75rem' }}>BMI</th>
                      <th style={{ padding: '0.75rem' }}>BP</th>
                      <th style={{ padding: '0.75rem' }}>Heart Rate</th>
                      <th style={{ padding: '0.75rem' }}>SpO2</th>
                      <th style={{ padding: '0.75rem' }}>Status</th>
                      <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.slice(0, 4).map((rec) => (
                      <tr key={rec.id} style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.06)' }}>
                        <td style={{ padding: '0.75rem', color: '#e2e8f0' }}>
                          {new Date(rec.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td style={{ padding: '0.75rem' }}>{rec.analysis?.bmi || '--'}</td>
                        <td style={{ padding: '0.75rem' }}>{rec.systolic_bp}/{rec.diastolic_bp} mmHg</td>
                        <td style={{ padding: '0.75rem' }}>{rec.heart_rate} bpm</td>
                        <td style={{ padding: '0.75rem' }}>{rec.spo2}%</td>
                        <td style={{ padding: '0.75rem' }}>
                          <StatusBadge status={rec.analysis?.overall_status || 'Recorded'} size="sm" />
                        </td>
                        <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                          <Link
                            to={`/analysis/${rec.id}`}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.25rem 0.65rem' }}
                          >
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <MedicalDisclaimerBanner compact />
        </>
      )}
    </div>
  );
};

export default Dashboard;
