import React from 'react';
import { AlertCircle } from 'lucide-react';

export const MedicalDisclaimerBanner = ({ compact = false }) => {
  return (
    <div
      className="glass-card"
      style={{
        padding: compact ? '0.75rem 1rem' : '1rem 1.25rem',
        borderLeft: '4px solid #38bdf8',
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.85rem',
        margin: '1rem 0',
      }}
    >
      <AlertCircle size={compact ? 20 : 24} color="#38bdf8" style={{ flexShrink: 0 }} />
      <p style={{ fontSize: compact ? '0.8rem' : '0.85rem', color: '#94a3b8', margin: 0 }}>
        <strong style={{ color: '#e2e8f0' }}>Informational Notice:</strong> This application provides
        informational health parameter analysis and does <em>not</em> provide a medical diagnosis or prescribe
        treatments. Always consult a qualified physician or healthcare provider for medical advice.
      </p>
    </div>
  );
};

export default MedicalDisclaimerBanner;
