import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Activity, 
  Heart, 
  Weight, 
  Zap, 
  Sparkles, 
  AlertCircle,
  Calendar,
  PlusCircle 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { healthService } from '../services/api';
import MedicalDisclaimerBanner from '../components/MedicalDisclaimerBanner';

// Register ChartJS plugins
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const Trends = () => {
  const [trendsData, setTrendsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'bp', 'bmi', 'vitals', 'glucose'

  useEffect(() => {
    fetchTrends();
  }, []);

  const fetchTrends = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await healthService.getTrends();
      setTrendsData(data);
    } catch (err) {
      console.error('Error fetching trends:', err);
      setError('Unable to load longitudinal health trends from the database.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
        <div style={{ width: '45px', height: '45px', border: '3px solid rgba(6, 182, 212, 0.2)', borderTop: '3px solid #06b6d4', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: '#94a3b8' }}>Aggregating longitudinal health telemetry...</p>
      </div>
    );
  }

  const hasData = trendsData && trendsData.dates && trendsData.dates.length > 0;

  if (!hasData) {
    return (
      <div className="glass-card" style={{ padding: '3.5rem 2rem', textAlign: 'center', maxWidth: '640px', margin: '2rem auto' }}>
        <TrendingUp size={48} color="#06b6d4" style={{ marginBottom: '1rem' }} />
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>No Longitudinal Trends Available</h2>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          Longitudinal trend tracking requires at least one submitted health check-in record.
          Record multiple assessments over time to visualize trajectories for blood pressure, BMI, glucose, and oxygenation.
        </p>
        <Link to="/health-entry" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>Record Your First Check-In</span>
        </Link>
      </div>
    );
  }

  // Common Chart.js options for clinical dark mode
  const baseChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 12, weight: '500' },
          usePointStyle: true,
          boxWidth: 8,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(6, 182, 212, 0.3)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(148, 163, 184, 0.06)' },
        ticks: { color: '#64748b', font: { size: 11 } },
      },
      y: {
        grid: { color: 'rgba(148, 163, 184, 0.08)' },
        ticks: { color: '#64748b', font: { size: 11 } },
      },
    },
  };

  // 1. Blood Pressure Chart Data (Dual Line)
  const bpChartData = {
    labels: trendsData.dates,
    datasets: [
      {
        label: 'Systolic BP (mmHg)',
        data: trendsData.systolic_bps,
        borderColor: '#f43f5e',
        backgroundColor: 'rgba(244, 63, 94, 0.08)',
        borderWidth: 2.5,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#f43f5e',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Diastolic BP (mmHg)',
        data: trendsData.diastolic_bps,
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56, 189, 248, 0.08)',
        borderWidth: 2.5,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#38bdf8',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  // 2. BMI and Weight Chart Data
  const bmiChartData = {
    labels: trendsData.dates,
    datasets: [
      {
        label: 'BMI (kg/m²)',
        data: trendsData.bmis,
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.12)',
        borderWidth: 2.5,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#06b6d4',
        pointRadius: 4,
        yAxisID: 'y',
      },
      {
        label: 'Weight (kg)',
        data: trendsData.weights,
        borderColor: '#10b981',
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderDash: [5, 5],
        tension: 0.3,
        pointBackgroundColor: '#10b981',
        pointRadius: 4,
        yAxisID: 'y1',
      },
    ],
  };

  // 3. Heart Rate and SpO2 Chart Data
  const vitalsChartData = {
    labels: trendsData.dates,
    datasets: [
      {
        label: 'Resting Heart Rate (bpm)',
        data: trendsData.heart_rates,
        borderColor: '#ec4899',
        backgroundColor: 'rgba(236, 72, 153, 0.08)',
        borderWidth: 2.5,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#ec4899',
        pointRadius: 4,
        yAxisID: 'y',
      },
      {
        label: 'SpO2 Oxygen (%)',
        data: trendsData.spo2s,
        borderColor: '#38bdf8',
        backgroundColor: 'transparent',
        borderWidth: 2.5,
        tension: 0.3,
        pointBackgroundColor: '#38bdf8',
        pointRadius: 4,
        yAxisID: 'y1',
      },
    ],
  };

  // 4. Blood Glucose Chart Data
  const glucoseChartData = {
    labels: trendsData.dates,
    datasets: [
      {
        label: 'Blood Glucose (mg/dL)',
        data: trendsData.blood_glucoses,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.12)',
        borderWidth: 2.5,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#8b5cf6',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Longitudinal Trend Analytics</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            Historical time-series trajectories for vital physiological parameters powered by real database records
          </p>
        </div>

        {/* View switcher tabs */}
        <div
          style={{
            display: 'flex',
            gap: '0.35rem',
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            padding: '0.35rem',
            borderRadius: '10px',
            border: '1px solid rgba(148, 163, 184, 0.12)',
          }}
        >
          {['all', 'bp', 'bmi', 'vitals', 'glucose'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="btn btn-sm"
              style={{
                textTransform: 'uppercase',
                fontSize: '0.75rem',
                padding: '0.35rem 0.75rem',
                backgroundColor: activeTab === tab ? '#06b6d4' : 'transparent',
                color: activeTab === tab ? '#fff' : '#94a3b8',
                boxShadow: activeTab === tab ? '0 2px 10px rgba(6, 182, 212, 0.4)' : 'none',
              }}
            >
              {tab === 'all' ? 'All Metrics' : tab.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {error && (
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
          <span>{error}</span>
        </div>
      )}

      {/* Grid of Interactive Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: activeTab === 'all' ? 'repeat(auto-fit, minmax(480px, 1fr))' : '1fr', gap: '1.5rem' }}>
        {/* Blood Pressure Chart */}
        {(activeTab === 'all' || activeTab === 'bp') && (
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Heart size={20} color="#f43f5e" />
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Blood Pressure Trajectory</h2>
              </div>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Target: &lt; 120 / &lt; 80 mmHg</span>
            </div>
            <div style={{ height: '280px' }}>
              <Line data={bpChartData} options={baseChartOptions} />
            </div>
          </div>
        )}

        {/* BMI & Weight Chart */}
        {(activeTab === 'all' || activeTab === 'bmi') && (
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Weight size={20} color="#06b6d4" />
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>BMI & Body Weight Progress</h2>
              </div>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Target BMI: 18.5 – 24.9</span>
            </div>
            <div style={{ height: '280px' }}>
              <Line
                data={bmiChartData}
                options={{
                  ...baseChartOptions,
                  scales: {
                    ...baseChartOptions.scales,
                    y: {
                      ...baseChartOptions.scales.y,
                      position: 'left',
                      title: { display: true, text: 'BMI (kg/m²)', color: '#06b6d4' },
                    },
                    y1: {
                      ...baseChartOptions.scales.y,
                      position: 'right',
                      grid: { drawOnChartArea: false },
                      title: { display: true, text: 'Weight (kg)', color: '#10b981' },
                    },
                  },
                }}
              />
            </div>
          </div>
        )}

        {/* Heart Rate & SpO2 Chart */}
        {(activeTab === 'all' || activeTab === 'vitals') && (
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity size={20} color="#ec4899" />
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Pulse & Oxygenation Trajectory</h2>
              </div>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>SpO2 Target: &gt; 95%</span>
            </div>
            <div style={{ height: '280px' }}>
              <Line
                data={vitalsChartData}
                options={{
                  ...baseChartOptions,
                  scales: {
                    ...baseChartOptions.scales,
                    y: {
                      ...baseChartOptions.scales.y,
                      position: 'left',
                      title: { display: true, text: 'Heart Rate (bpm)', color: '#ec4899' },
                    },
                    y1: {
                      ...baseChartOptions.scales.y,
                      position: 'right',
                      min: 80,
                      max: 100,
                      grid: { drawOnChartArea: false },
                      title: { display: true, text: 'SpO2 (%)', color: '#38bdf8' },
                    },
                  },
                }}
              />
            </div>
          </div>
        )}

        {/* Blood Glucose Chart */}
        {(activeTab === 'all' || activeTab === 'glucose') && (
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={20} color="#8b5cf6" />
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Glycemic Regulation Trend</h2>
              </div>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Fasting Target: 70 – 99 mg/dL</span>
            </div>
            <div style={{ height: '280px' }}>
              <Line data={glucoseChartData} options={baseChartOptions} />
            </div>
          </div>
        )}
      </div>

      <MedicalDisclaimerBanner compact />
    </div>
  );
};

export default Trends;
