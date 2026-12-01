import React from 'react';
import { Activity, ShieldCheck, Database, FileText } from 'lucide-react';

export const Footer = () => {
  return (
    <footer
      style={{
        marginTop: 'auto',
        borderTop: '1px solid rgba(148, 163, 184, 0.1)',
        backgroundColor: 'rgba(5, 8, 17, 0.95)',
        padding: '2rem 1.5rem 1.5rem',
        color: '#64748b',
        fontSize: '0.82rem',
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="#06b6d4" />
            <span style={{ color: '#e2e8f0', fontWeight: 600, fontFamily: 'Outfit' }}>
              Intelligent Health Parameter Analysis System
            </span>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <ShieldCheck size={14} color="#10b981" />
              <span>AHA & WHO Clinical Criteria</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Database size={14} color="#3b82f6" />
              <span>FastAPI & MySQL Architecture</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <FileText size={14} color="#f59e0b" />
              <span>ReportLab PDF Engine</span>
            </span>
          </div>
        </div>

        <div
          style={{
            padding: '0.75rem 1rem',
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            borderRadius: '8px',
            border: '1px solid rgba(148, 163, 184, 0.08)',
            lineHeight: 1.5,
          }}
        >
          <strong style={{ color: '#94a3b8' }}>Clinical Disclaimer:</strong> This application is designed
          as an informational and educational risk assessment tool. It does not provide medical diagnosis,
          prognosis, or treatment plans. If you have concerns regarding your health or are experiencing
          acute symptoms, immediately seek guidance from a qualified medical doctor or emergency services.
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            paddingTop: '0.5rem',
            borderTop: '1px solid rgba(148, 163, 184, 0.05)',
            fontSize: '0.75rem',
          }}
        >
          <span>© {new Date().getFullYear()} Intelligent Health Analysis. Production Full-Stack Web Application.</span>
          <span>FastAPI • React 18 • MySQL • Chart.js</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
