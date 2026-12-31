import React, { useState } from 'react';
import { 
  BarChart3, 
  FileSpreadsheet, 
  Download, 
  RefreshCw, 
  Terminal, 
  ExternalLink,
  CheckCircle,
  Clock,
  Sparkles
} from 'lucide-react';

export default function StatsTracker({ jobs, agentLogs, onExportCSV, onSyncSheets }) {
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);

  const total = jobs.length;
  const shortlisted = jobs.filter(j => j.status === 'shortlisted').length;
  const applied = jobs.filter(j => j.status === 'applied').length;
  const interviews = jobs.filter(j => j.status === 'interview').length;

  const handleSyncClick = async () => {
    setSyncing(true);
    const res = await onSyncSheets();
    setSyncing(false);
    setSyncMessage(res?.message || 'Sync complete');
    setTimeout(() => setSyncMessage(null), 3000);
  };

  return (
    <div>
      {/* Metric Cards Row */}
      <div className="metrics-grid">
        <div className="glass-panel metric-card">
          <div className="metric-info">
            <h4>Total Discovered</h4>
            <div className="metric-value">{total}</div>
          </div>
          <div className="metric-icon-wrap" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa' }}>
            <BarChart3 size={24} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <h4>AI Shortlisted</h4>
            <div className="metric-value" style={{ color: '#c084fc' }}>{shortlisted}</div>
          </div>
          <div className="metric-icon-wrap" style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#c084fc' }}>
            <Sparkles size={24} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <h4>Applications Submitted</h4>
            <div className="metric-value" style={{ color: '#34d399' }}>{applied}</div>
          </div>
          <div className="metric-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
            <CheckCircle size={24} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <h4>Interviews & Calls</h4>
            <div className="metric-value" style={{ color: '#fde047' }}>{interviews}</div>
          </div>
          <div className="metric-icon-wrap" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fde047' }}>
            🎉
          </div>
        </div>
      </div>

      {/* Google Sheets Sync & Download Bar */}
      <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <FileSpreadsheet size={18} color="#10b981" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#ffffff' }}>
                Google Sheets Application Database
              </h3>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              All tracked job postings, submission dates, match scores, and interview updates are formatted for Google Sheets.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {syncMessage && (
              <span style={{ fontSize: '0.82rem', color: '#34d399' }}>{syncMessage}</span>
            )}
            <button 
              className="btn btn-secondary btn-sm"
              onClick={handleSyncClick}
              disabled={syncing}
            >
              <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
              <span>{syncing ? 'Syncing...' : 'Sync to Google Sheet'}</span>
            </button>
            <button 
              id="btn-download-csv"
              className="btn btn-primary btn-sm"
              onClick={onExportCSV}
            >
              <Download size={14} />
              <span>Download Google Sheets (.CSV)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Applications Data Table */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '600', color: '#ffffff', marginBottom: '16px' }}>
          Application Tracking Sheet View ({jobs.length} Records)
        </h3>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Role</th>
                <th>Portal</th>
                <th>Location</th>
                <th>Fit Score</th>
                <th>Status</th>
                <th>Applied Date</th>
                <th>Job Link</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td style={{ fontWeight: '600', color: '#ffffff' }}>{job.company}</td>
                  <td>{job.title}</td>
                  <td>
                    <span className={`badge badge-${job.portal.toLowerCase()}`}>
                      {job.portal}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{job.location}</td>
                  <td>
                    <span style={{ fontWeight: '700', color: job.matchScore >= 80 ? '#34d399' : '#fbbf24' }}>
                      {job.matchScore}%
                    </span>
                  </td>
                  <td>
                    {job.status === 'applied' && <span className="badge badge-status-applied">Applied</span>}
                    {job.status === 'interview' && <span className="badge badge-status-interview">Interview</span>}
                    {job.status === 'shortlisted' && <span className="badge badge-status-shortlisted">Shortlisted</span>}
                    {job.status === 'assessment' && <span className="badge badge-match-med">Assessment</span>}
                    {job.status === 'rejected' && <span className="badge" style={{ color: '#f87171' }}>Rejected</span>}
                  </td>
                  <td style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                    {job.appliedAt ? new Date(job.appliedAt).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td>
                    <a 
                      href={job.applyUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{ color: 'var(--accent-cyan)', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                    >
                      <span>Link</span>
                      <ExternalLink size={12} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Real-Time Agent Thought Terminal */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Terminal size={18} color="var(--accent-cyan)" />
          <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#ffffff' }}>
            Live Autonomous Agent Activity Stream
          </h3>
          <span className="badge badge-match-high" style={{ fontSize: '0.65rem', marginLeft: 'auto' }}>
            Streaming
          </span>
        </div>

        <div className="terminal-window">
          {agentLogs.length === 0 ? (
            <div className="terminal-line" style={{ color: '#64748b' }}>
              [Waiting for agent activity...]
            </div>
          ) : (
            agentLogs.map((log, i) => (
              <div key={log.id || i} className="terminal-line">
                <span className="terminal-time">[{log.timeFormatted || '14:48'}]</span>
                <span style={{ 
                  color: log.type === 'success' ? '#4ade80' : 
                         log.type === 'match' ? '#38bdf8' : 
                         log.type === 'scan' ? '#fde047' : '#cbd5e1' 
                }}>
                  {log.message}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
