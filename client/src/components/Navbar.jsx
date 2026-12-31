import React from 'react';
import { 
  Briefcase, 
  MessageSquare, 
  Mail, 
  BarChart3, 
  User, 
  RefreshCw, 
  FileSpreadsheet,
  Zap,
  Mic,
  Cpu,
  Columns3
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, agentStatus, onScan, isScanning, onExportCSV }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <div className="brand-section">
          <div className="brand-icon">
            🤖
          </div>
          <div>
            <div className="brand-title">
              <span>AutoJob AI</span>
              <span className="badge badge-match-high" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                PRO
              </span>
            </div>
            <div className="brand-subtitle">
              Mehrab Ali · LinkedIn · Indeed · Naukri · Apna · WhatsApp
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="nav-tabs">
          <button 
            id="tab-btn-voice"
            className={`nav-tab-btn ${activeTab === 'voice' ? 'active' : ''}`}
            onClick={() => setActiveTab('voice')}
            style={{ color: activeTab === 'voice' ? '#ffffff' : '#38bdf8' }}
          >
            <Mic size={16} color="var(--accent-cyan)" />
            <span>Voice & Mock Coach</span>
          </button>

          <button 
            id="tab-btn-kanban"
            className={`nav-tab-btn ${activeTab === 'kanban' ? 'active' : ''}`}
            onClick={() => setActiveTab('kanban')}
            style={{ color: activeTab === 'kanban' ? '#ffffff' : '#c084fc' }}
          >
            <Columns3 size={16} color="#c084fc" />
            <span>Kanban Pipeline</span>
          </button>

          <button 
            id="tab-btn-jobs"
            className={`nav-tab-btn ${activeTab === 'jobs' ? 'active' : ''}`}
            onClick={() => setActiveTab('jobs')}
          >
            <Briefcase size={16} />
            <span>Job Radar & Apply</span>
          </button>

          <button 
            id="tab-btn-autofill"
            className={`nav-tab-btn ${activeTab === 'autofill' ? 'active' : ''}`}
            onClick={() => setActiveTab('autofill')}
            style={{ color: activeTab === 'autofill' ? '#ffffff' : '#38bdf8' }}
          >
            <Zap size={16} color="#38bdf8" />
            <span>1-Click AutoFill</span>
          </button>

          <button 
            id="tab-btn-whatsapp"
            className={`nav-tab-btn ${activeTab === 'whatsapp' ? 'active' : ''}`}
            onClick={() => setActiveTab('whatsapp')}
          >
            <MessageSquare size={16} />
            <span>WhatsApp (+91 XXXXXXXXXX)</span>
          </button>

          <button 
            id="tab-btn-emails"
            className={`nav-tab-btn ${activeTab === 'emails' ? 'active' : ''}`}
            onClick={() => setActiveTab('emails')}
          >
            <Mail size={16} />
            <span>Recruiter Radar</span>
          </button>

          <button 
            id="tab-btn-tracker"
            className={`nav-tab-btn ${activeTab === 'tracker' ? 'active' : ''}`}
            onClick={() => setActiveTab('tracker')}
          >
            <BarChart3 size={16} />
            <span>Analytics & Sheets</span>
          </button>

          <button 
            id="tab-btn-n8n"
            className={`nav-tab-btn ${activeTab === 'n8n' ? 'active' : ''}`}
            onClick={() => setActiveTab('n8n')}
            style={{ color: activeTab === 'n8n' ? '#ffffff' : '#fdba74' }}
          >
            <Cpu size={16} color="#fdba74" />
            <span>n8n Connect</span>
          </button>

          <button 
            id="tab-btn-profile"
            className={`nav-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={16} />
            <span>Profile & AI</span>
          </button>
        </nav>

        {/* Status & Quick Actions */}
        <div className="nav-actions">
          <div className="agent-status-pill">
            <span className="pulse-indicator"></span>
            <span>Agent Active</span>
          </div>

          <button 
            id="btn-scan-jobs"
            className="btn btn-primary btn-sm"
            onClick={onScan}
            disabled={isScanning}
          >
            <RefreshCw size={14} className={isScanning ? 'animate-spin' : ''} />
            <span>{isScanning ? 'Scanning Feeds...' : 'Scan Portals'}</span>
          </button>

          <button 
            id="btn-export-csv"
            className="btn btn-secondary btn-sm"
            onClick={onExportCSV}
            title="Download CSV for Google Sheets"
          >
            <FileSpreadsheet size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
