import React from 'react';
import StatusBadge from './StatusBadge';

export const StatCard = ({
  icon: Icon,
  title,
  value,
  unit,
  status,
  reference,
  color = '#06b6d4',
}) => {
  return (
    <div
      className="glass-card glass-card-interactive"
      style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-20px',
          right: '-20px',
          width: '70px',
          height: '70px',
          borderRadius: '50%',
          background: color,
          opacity: 0.08,
          pointerEvents: 'none',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div
            style={{
              padding: '0.5rem',
              borderRadius: '8px',
              backgroundColor: `${color}18`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {Icon && <Icon size={18} color={color} />}
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8' }}>
            {title}
          </span>
        </div>
        {status && <StatusBadge status={status} size="sm" />}
      </div>

      <div style={{ margin: '0.25rem 0' }}>
        <span style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'Outfit', color: '#f8fafc' }}>
          {value !== undefined && value !== null ? value : '--'}
        </span>
        {unit && (
          <span style={{ fontSize: '0.85rem', color: '#94a3b8', marginLeft: '0.35rem' }}>
            {unit}
          </span>
        )}
      </div>

      {reference && (
        <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(148, 163, 184, 0.08)' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
            Ref: {reference}
          </span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
