import React, { useState, useEffect } from 'react';
import { Users, Activity, FileText, Shield, RefreshCw, AlertCircle } from 'lucide-react';
import { adminService } from '../services/api';
import StatCard from '../components/StatCard';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers(),
      ]);
      setStats(statsRes);
      setUsers(usersRes);
    } catch (err) {
      console.error('Admin fetch error:', err);
      setError(err.response?.status === 403
        ? 'You do not have admin privileges.'
        : 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', color: '#06b6d4' }} />
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: '600px', margin: '3rem auto', textAlign: 'center' }}>
        <div className="glass-card" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <AlertCircle size={48} color="#f43f5e" />
          <h2>Access Denied</h2>
          <p style={{ color: '#94a3b8' }}>{error}</p>
          <button onClick={fetchData} className="btn btn-primary"><RefreshCw size={16} /> Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Shield size={28} /> Admin Dashboard
        </h1>
        <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>System overview and user management</p>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
          <StatCard icon={<Users size={22} />} label="Total Users" value={stats.total_users ?? 0} color="#8b5cf6" />
          <StatCard icon={<Activity size={22} />} label="Health Records" value={stats.total_records ?? 0} color="#06b6d4" />
          <StatCard icon={<FileText size={22} />} label="Analyses Done" value={stats.total_analyses ?? 0} color="#10b981" />
          <StatCard icon={<Shield size={22} />} label="Admins" value={stats.admin_count ?? 0} color="#f59e0b" />
        </div>
      )}

      {/* Users Table */}
      <div className="glass-card" style={{ padding: '1.5rem', overflow: 'auto' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Users size={20} /> Registered Users
          <span style={{ marginLeft: 'auto', fontSize: '0.85rem', color: '#64748b', fontWeight: 400 }}>{users.length} total</span>
        </h2>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              {['ID', 'Name', 'Email', 'Role', 'Joined'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '0.75rem 1rem', color: '#94a3b8', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id || i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <td style={{ padding: '0.75rem 1rem', fontSize: '0.9rem' }}>{u.id}</td>
                <td style={{ padding: '0.75rem 1rem', fontWeight: 600, fontSize: '0.9rem' }}>{u.full_name || u.name || '—'}</td>
                <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.9rem' }}>{u.email}</td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <span style={{
                    padding: '0.2rem 0.65rem',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    background: u.role === 'admin' ? 'rgba(245,158,11,0.15)' : 'rgba(6,182,212,0.15)',
                    color: u.role === 'admin' ? '#fbbf24' : '#22d3ee',
                  }}>{u.role || 'user'}</span>
                </td>
                <td style={{ padding: '0.75rem 1rem', color: '#64748b', fontSize: '0.85rem' }}>
                  {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>No users found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
