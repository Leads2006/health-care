import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  History, 
  Search, 
  Trash2, 
  FileText, 
  ExternalLink, 
  PlusCircle, 
  AlertCircle,
  Calendar,
  Filter
} from 'lucide-react';
import { healthService } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import MedicalDisclaimerBanner from '../components/MedicalDisclaimerBanner';

export const HealthHistory = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await healthService.getRecords();
      setRecords(data);
    } catch (err) {
      console.error('Error fetching records:', err);
      setError('Failed to retrieve past clinical records.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete Health Record #${id}? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    try {
      await healthService.deleteRecord(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error('Error deleting record:', err);
      alert('Could not delete record. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredRecords = records.filter((rec) => {
    const status = rec.analysis?.overall_status || '';
    const dateStr = new Date(rec.created_at).toLocaleDateString();
    const matchesSearch =
      status.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dateStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(rec.id).includes(searchTerm);

    const matchesFilter =
      statusFilter === 'ALL' ||
      (statusFilter === 'OPTIMAL' && status.toLowerCase().includes('optimal')) ||
      (statusFilter === 'ATTENTION' && (status.toLowerCase().includes('attention') || status.toLowerCase().includes('moderate'))) ||
      (statusFilter === 'CRITICAL' && (status.toLowerCase().includes('high') || status.toLowerCase().includes('crisis')));

    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
        <div style={{ width: '45px', height: '45px', border: '3px solid rgba(6, 182, 212, 0.2)', borderTop: '3px solid #06b6d4', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: '#94a3b8' }}>Loading chronological clinical history...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Clinical Assessment History</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            Complete historical audit trail of your submitted biometric records
          </p>
        </div>

        <Link to="/health-entry" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>New Check-In</span>
        </Link>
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

      {/* Filter & Search Bar */}
      <div
        className="glass-card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '400px' }}>
          <input
            type="text"
            placeholder="Search by date, ID, or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '2.5rem', paddingRight: '1rem' }}
          />
          <Search size={18} color="#64748b" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <Filter size={16} color="#94a3b8" />
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Filter Risk:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-select"
            style={{ width: 'auto', padding: '0.45rem 1rem', fontSize: '0.85rem' }}
          >
            <option value="ALL">All Records ({records.length})</option>
            <option value="OPTIMAL">Optimal Health</option>
            <option value="ATTENTION">Needs Attention / Moderate</option>
            <option value="CRITICAL">High Risk</option>
          </select>
        </div>
      </div>

      {/* Table Card */}
      <div className="glass-card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        {filteredRecords.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <History size={40} color="#64748b" style={{ marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>No Matching Records Found</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              {records.length === 0
                ? 'You have not submitted any health measurements yet.'
                : 'No records match your search or filter parameters.'}
            </p>
            {records.length === 0 && (
              <Link to="/health-entry" className="btn btn-primary btn-sm">
                Record First Entry
              </Link>
            )}
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.15)', textAlign: 'left', color: '#94a3b8' }}>
                <th style={{ padding: '0.85rem' }}>Record</th>
                <th style={{ padding: '0.85rem' }}>Date & Time</th>
                <th style={{ padding: '0.85rem' }}>BMI</th>
                <th style={{ padding: '0.85rem' }}>Blood Pressure</th>
                <th style={{ padding: '0.85rem' }}>Heart Rate</th>
                <th style={{ padding: '0.85rem' }}>SpO2</th>
                <th style={{ padding: '0.85rem' }}>Glucose</th>
                <th style={{ padding: '0.85rem' }}>Overall Status</th>
                <th style={{ padding: '0.85rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((rec) => (
                <tr
                  key={rec.id}
                  style={{
                    borderBottom: '1px solid rgba(148, 163, 184, 0.08)',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(30, 41, 59, 0.4)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td style={{ padding: '0.85rem', fontWeight: 600, color: '#06b6d4' }}>
                    #{rec.id}
                  </td>
                  <td style={{ padding: '0.85rem', color: '#e2e8f0' }}>
                    {new Date(rec.created_at).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td style={{ padding: '0.85rem', fontWeight: 600 }}>
                    {rec.analysis?.bmi || '--'}
                  </td>
                  <td style={{ padding: '0.85rem' }}>
                    {rec.systolic_bp} / {rec.diastolic_bp} <span style={{ fontSize: '0.75rem', color: '#64748b' }}>mmHg</span>
                  </td>
                  <td style={{ padding: '0.85rem' }}>
                    {rec.heart_rate} <span style={{ fontSize: '0.75rem', color: '#64748b' }}>bpm</span>
                  </td>
                  <td style={{ padding: '0.85rem' }}>
                    {rec.spo2}%
                  </td>
                  <td style={{ padding: '0.85rem' }}>
                    {rec.blood_glucose} <span style={{ fontSize: '0.75rem', color: '#64748b' }}>mg/dL</span>
                  </td>
                  <td style={{ padding: '0.85rem' }}>
                    <StatusBadge status={rec.analysis?.overall_status || 'Recorded'} size="sm" />
                  </td>
                  <td style={{ padding: '0.85rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem', alignItems: 'center' }}>
                      <Link
                        to={`/analysis/${rec.id}`}
                        className="btn btn-secondary btn-sm"
                        title="View Detailed Analysis"
                        style={{ padding: '0.3rem 0.6rem' }}
                      >
                        <ExternalLink size={14} />
                        <span>Analysis</span>
                      </Link>

                      <Link
                        to={`/report/${rec.id}`}
                        className="btn btn-secondary btn-sm"
                        title="View PDF Report"
                        style={{ padding: '0.3rem 0.6rem' }}
                      >
                        <FileText size={14} />
                        <span>PDF</span>
                      </Link>

                      <button
                        onClick={() => handleDelete(rec.id)}
                        disabled={deletingId === rec.id}
                        className="btn btn-sm"
                        title="Delete Record"
                        style={{
                          padding: '0.3rem 0.5rem',
                          background: 'rgba(244, 63, 94, 0.1)',
                          border: '1px solid rgba(244, 63, 94, 0.25)',
                          color: '#f43f5e',
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <MedicalDisclaimerBanner compact />
    </div>
  );
};

export default HealthHistory;
