import React, { useState, useEffect } from 'react';
import { 
  User as UserIcon, 
  Mail, 
  Calendar, 
  Shield, 
  Lock, 
  CheckCircle2, 
  AlertCircle, 
  Activity, 
  Clock 
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { authService, healthService } from '../services/api';
import MedicalDisclaimerBanner from '../components/MedicalDisclaimerBanner';

export const Profile = () => {
  const { user, updateUser } = useAuth();
  
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    age: user?.age || '',
    gender: user?.gender || 'Male',
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  const [recordsCount, setRecordsCount] = useState(0);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name,
        age: user.age,
        gender: user.gender,
      });
    }
    fetchUserStats();
  }, [user]);

  const fetchUserStats = async () => {
    try {
      const records = await healthService.getRecords();
      setRecordsCount(records.length);
    } catch (err) {
      console.warn('Could not fetch record stats for profile');
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    setSavingProfile(true);

    try {
      const ageNum = parseInt(profileForm.age, 10);
      const updated = await authService.updateProfile({
        name: profileForm.name.trim(),
        age: ageNum,
        gender: profileForm.gender,
      });
      updateUser(updated);
      setProfileSuccess('Profile details successfully updated.');
    } catch (err) {
      console.error('Update profile error:', err);
      const msg = err.response?.data?.detail || 'Failed to update profile details.';
      setProfileError(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (passwordForm.new_password.length < 6) {
      setPasswordError('New password must contain at least 6 characters.');
      return;
    }

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordError('New password and confirmation password do not match.');
      return;
    }

    setSavingPassword(true);

    try {
      await authService.updateProfile({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      });
      setPasswordSuccess('Password successfully updated.');
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: '',
      });
    } catch (err) {
      console.error('Password change error:', err);
      const msg = err.response?.data?.detail || 'Failed to change password. Please verify current password.';
      setPasswordError(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Account & Health Profile</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
          Manage your personal patient demographics and account security settings
        </p>
      </div>

      {/* User Info Overview Banner */}
      <div
        className="glass-card"
        style={{
          padding: '2rem',
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          borderLeft: '5px solid #06b6d4',
        }}
      >
        <div
          style={{
            width: '70px',
            height: '70px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            fontWeight: 800,
            boxShadow: '0 0 25px rgba(6, 182, 212, 0.4)',
          }}
        >
          {user?.name ? user.name[0].toUpperCase() : 'U'}
        </div>

        <div style={{ flex: 1, minWidth: '240px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{user?.name}</h2>
            {user?.is_admin && (
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  backgroundColor: 'rgba(244, 63, 94, 0.15)',
                  color: '#f43f5e',
                  border: '1px solid rgba(244, 63, 94, 0.3)',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '6px',
                  textTransform: 'uppercase',
                }}
              >
                Administrator
              </span>
            )}
          </div>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
            <Mail size={14} />
            {user?.email}
          </p>
        </div>

        {/* Stats Pills */}
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center', padding: '0.5rem 1rem', backgroundColor: 'rgba(30, 41, 59, 0.5)', borderRadius: '10px' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#06b6d4', display: 'block' }}>
              {recordsCount}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Check-Ins</span>
          </div>

          <div style={{ textAlign: 'center', padding: '0.5rem 1rem', backgroundColor: 'rgba(30, 41, 59, 0.5)', borderRadius: '10px' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10b981', display: 'block' }}>
              {user?.age || '--'}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Age</span>
          </div>

          <div style={{ textAlign: 'center', padding: '0.5rem 1rem', backgroundColor: 'rgba(30, 41, 59, 0.5)', borderRadius: '10px' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f59e0b', display: 'block' }}>
              {user?.gender || '--'}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Gender</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem' }}>
        {/* Edit Demographics Form */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserIcon size={18} color="#06b6d4" />
            <span>Update Demographics</span>
          </h3>

          {profileSuccess && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', color: '#34d399', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              <CheckCircle2 size={16} />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', backgroundColor: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '8px', color: '#fb7185', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              <AlertCircle size={16} />
              <span>{profileError}</span>
            </div>
          )}

          <form onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="profile_name">Full Name</label>
              <input
                id="profile_name"
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="form-input"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="profile_age">Age</label>
                <input
                  id="profile_age"
                  type="number"
                  required
                  min="1"
                  max="120"
                  value={profileForm.age}
                  onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile_gender">Gender</label>
                <select
                  id="profile_gender"
                  value={profileForm.gender}
                  onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                  className="form-select"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={savingProfile} className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              {savingProfile ? 'Saving Changes...' : 'Update Details'}
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={18} color="#f43f5e" />
            <span>Security & Password</span>
          </h3>

          {passwordSuccess && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', color: '#34d399', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              <CheckCircle2 size={16} />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', backgroundColor: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '8px', color: '#fb7185', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              <AlertCircle size={16} />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="current_pw">Current Password</label>
              <input
                id="current_pw"
                type="password"
                required
                value={passwordForm.current_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                placeholder="••••••••"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="new_pw">New Password (min 6 chars)</label>
              <input
                id="new_pw"
                type="password"
                required
                minLength={6}
                value={passwordForm.new_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                placeholder="••••••••"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirm_pw">Confirm New Password</label>
              <input
                id="confirm_pw"
                type="password"
                required
                value={passwordForm.confirm_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                placeholder="••••••••"
                className="form-input"
              />
            </div>

            <button type="submit" disabled={savingPassword} className="btn btn-secondary" style={{ width: '100%', marginTop: '0.5rem' }}>
              {savingPassword ? 'Updating Password...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>

      <MedicalDisclaimerBanner compact />
    </div>
  );
};

export default Profile;
