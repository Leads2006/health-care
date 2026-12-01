import React from 'react';

export const StatusBadge = ({ status = 'Normal', size = 'md' }) => {
  const getVariant = (st) => {
    const s = String(st || '').toLowerCase();
    if (s.includes('optimal') || s.includes('normal')) return 'optimal';
    if (
      s.includes('elevated') ||
      s.includes('overweight') ||
      s.includes('insufficient') ||
      s.includes('mild') ||
      s.includes('attention') ||
      s.includes('moderate') ||
      s.includes('prediabetes') ||
      s.includes('impaired')
    ) {
      return 'warning';
    }
    if (
      s.includes('high') ||
      s.includes('critical') ||
      s.includes('crisis') ||
      s.includes('stage 2') ||
      s.includes('hypoxia') ||
      s.includes('severe') ||
      s.includes('hyperglycemia') ||
      s.includes('obese')
    ) {
      return 'critical';
    }
    return 'info';
  };

  const variant = getVariant(status);

  return (
    <span className={`status-badge ${variant} ${size === 'sm' ? 'btn-sm' : ''}`}>
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: 'currentColor',
          display: 'inline-block',
        }}
      />
      {status}
    </span>
  );
};

export default StatusBadge;
