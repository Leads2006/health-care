import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FileText, Download, ArrowLeft, AlertCircle, Loader } from 'lucide-react';
import { healthService } from '../services/api';

export const ReportView = () => {
  const { id } = useParams();
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [autoStarted, setAutoStarted] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    setError('');
    try {
      const blob = await healthService.downloadPdfReport(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Health_Report_Record_${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('PDF download error:', err);
      const msg = err.response?.status === 400
        ? 'This record has not been analyzed yet. Please run analysis first.'
        : 'Failed to generate PDF report. Please check the backend server.';
      setError(msg);
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    if (!autoStarted) {
      setAutoStarted(true);
      handleDownload();
    }
  }, []);

  return (
    <div style={{ maxWidth: '640px', margin: '3rem auto', textAlign: 'center' }}>
      <div
        className="glass-card"
        style={{
          padding: '3.5rem 2.5rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.5rem',
        }}
      >
        <div
          style={{
            width: '70px',
            height: '70px',
            borderRadius: '20px',
            background: downloading
              ? 'linear-gradient(135deg, #06b6d4, #3b82f6)'
              : error
              ? 'linear-gradient(135deg, #f43f5e, #e11d48)'
              : 'linear-gradient(135deg, #10b981, #06b6d4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: downloading
              ? '0 0 30px rgba(6, 182, 212, 0.4)'
              : error
              ? '0 0 30px rgba(244, 63, 94, 0.3)'
              : '0 0 30px rgba(16, 185, 129, 0.3)',
          }}
        >
          {downloading ? (
            <Loader size={32} color="#fff" style={{ animation: 'spin 1s linear infinite' }} />
          ) : (
            <FileText size={32} color="#fff" />
          )}
        </div>

        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            {downloading
              ? 'Generating Clinical Report...'
              : error
              ? 'Report Generation Issue'
              : 'PDF Report Ready'}
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            {downloading
              ? `Compiling parameter analysis for Record #${id} into a clinical PDF document...`
              : error
              ? ''
              : `Your clinical health summary report for Record #${id} has been generated and download started.`}
          </p>
        </div>

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '1rem',
              backgroundColor: 'rgba(244, 63, 94, 0.12)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              borderRadius: '10px',
              color: '#fb7185',
              fontSize: '0.9rem',
              width: '100%',
              textAlign: 'left',
            }}
          >
            <AlertCircle size={20} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
          {!downloading && (
            <button onClick={handleDownload} className="btn btn-primary">
              <Download size={18} />
              <span>{error ? 'Retry Download' : 'Download Again'}</span>
            </button>
          )}

          <Link to={`/analysis/${id}`} className="btn btn-secondary">
            <ArrowLeft size={18} />
            <span>Back to Analysis</span>
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ReportView;
