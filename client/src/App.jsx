import React, { useState, useEffect } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import JobCard from './components/JobCard';
import ApplicationPacketModal from './components/ApplicationPacketModal';
import WhatsAppHub from './components/WhatsAppHub';
import EmailTracker from './components/EmailTracker';
import StatsTracker from './components/StatsTracker';
import ProfileSettings from './components/ProfileSettings';
import VoiceAssistant from './components/VoiceAssistant';
import N8nHub from './components/N8nHub';
import KanbanBoard from './components/KanbanBoard';
import AutofillToolkit from './components/AutofillToolkit';
import { 
  Search, 
  Filter, 
  Sparkles, 
  Send, 
  RefreshCw, 
  CheckCircle2, 
  Briefcase,
  AlertCircle,
  Zap
} from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('voice'); // 'voice' | 'kanban' | 'jobs' | 'autofill' | 'whatsapp' | 'emails' | 'tracker' | 'profile'
  const [jobs, setJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [emails, setEmails] = useState([]);
  const [profile, setProfile] = useState({});
  const [settings, setSettings] = useState({});
  const [agentStatus, setAgentStatus] = useState({});
  const [isScanning, setIsScanning] = useState(false);
  const [isLiveFetching, setIsLiveFetching] = useState(false);
  const [selectedPacketJob, setSelectedPacketJob] = useState(null);
  const [voiceAssistantMode, setVoiceAssistantMode] = useState('commander');
  const [voiceCoachRole, setVoiceCoachRole] = useState('frontend');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [portalFilter, setPortalFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [minScore, setMinScore] = useState(60);

  // Load Initial Data
  const loadData = async () => {
    try {
      const [jobsRes, notifsRes, emailsRes, profileRes, settingsRes, statusRes] = await Promise.all([
        fetch('/api/jobs').then(r => r.json()),
        fetch('/api/notifications').then(r => r.json()),
        fetch('/api/emails').then(r => r.json()),
        fetch('/api/profile').then(r => r.json()),
        fetch('/api/settings').then(r => r.json()),
        fetch('/api/agent/status').then(r => r.json())
      ]);

      setJobs(jobsRes.jobs || []);
      setNotifications(notifsRes || []);
      setEmails(emailsRes || []);
      setProfile(profileRes || {});
      setSettings(settingsRes || {});
      setAgentStatus(statusRes || {});
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    }
  };

  useEffect(() => {
    loadData();

    // Auto poll agent status & notifications every 6 seconds
    const interval = setInterval(async () => {
      try {
        const [statusRes, notifsRes, emailsRes] = await Promise.all([
          fetch('/api/agent/status').then(r => r.json()),
          fetch('/api/notifications').then(r => r.json()),
          fetch('/api/emails').then(r => r.json())
        ]);
        setAgentStatus(statusRes || {});
        setNotifications(notifsRes || []);
        setEmails(emailsRes || []);
      } catch (err) {
        // silent fail on poll
      }
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  // Handle Manual Scan
  const handleScan = async () => {
    setIsScanning(true);
    try {
      await fetch('/api/agent/scan', { method: 'POST' });
      await loadData();
    } catch (err) {
      console.error('Scan error:', err);
    } finally {
      setIsScanning(false);
    }
  };

  // Handle User Approving and Applying to a Job
  const handleApplyJob = async (jobId) => {
    try {
      const res = await fetch(`/api/jobs/${jobId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      }).then(r => r.json());

      if (res.success) {
        // Update local jobs list
        setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status: 'applied', appliedAt: res.job.appliedAt } : j));
        if (res.notification) {
          setNotifications(prev => [res.notification, ...prev]);
          if (res.notification.waMeUrl) {
            try {
              window.open(res.notification.waMeUrl, '_blank');
            } catch (e) {
              console.warn('Popup blocked:', e);
            }
          }
        }
        // Refresh status
        const statusRes = await fetch('/api/agent/status').then(r => r.json());
        setAgentStatus(statusRes);
      }
    } catch (err) {
      console.error('Apply error:', err);
    }
  };

  // Handle Bulk Apply for all Shortlisted Jobs
  const handleBulkApply = async () => {
    const shortlistedIds = filteredJobs.filter(j => j.status === 'shortlisted').map(j => j.id);
    if (shortlistedIds.length === 0) return;

    if (!window.confirm(`Are you sure you want to approve and submit applications for ${shortlistedIds.length} shortlisted jobs? You will receive WhatsApp notifications for each submission.`)) {
      return;
    }

    try {
      const res = await fetch('/api/jobs/bulk-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobIds: shortlistedIds })
      }).then(r => r.json());

      if (res.success) {
        await loadData();
      }
    } catch (err) {
      console.error('Bulk apply error:', err);
    }
  };

  // Handle Kanban Stage Transition
  const handleStageChange = async (jobId, newStage) => {
    try {
      const res = await fetch(`/api/jobs/${jobId}/stage`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: newStage })
      }).then(r => r.json());

      if (res.success) {
        setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status: newStage } : j));
        loadData();
      }
    } catch (err) {
      console.error('Stage change error:', err);
    }
  };

  // Handle Adding Custom Referral Job
  const handleAddCustomJob = async (newJobData) => {
    try {
      const res = await fetch('/api/jobs/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newJobData)
      }).then(r => r.json());

      if (res.success) {
        setJobs(prev => [res.job, ...prev]);
        loadData();
      }
    } catch (err) {
      console.error('Add custom job error:', err);
    }
  };

  // Handle Starting Mock Interview for Specific Job
  const handleStartInterview = (job) => {
    const isSupport = /support|service|voice|chat|bpo|crm/i.test((job?.title || '') + ' ' + (job?.description || ''));
    setVoiceCoachRole(isSupport ? 'customerSupport' : 'frontend');
    setVoiceAssistantMode('coach');
    setActiveTab('voice');
  };

  // Handle Live External Job Radar Fetch
  const handleLiveFetch = async () => {
    setIsLiveFetching(true);
    try {
      const res = await fetch('/api/jobs/live-fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'frontend' })
      }).then(r => r.json());

      if (res.success) {
        await loadData();
        alert(`⚡ Live Job Radar: Analyzed and imported ${res.count} fresh job openings!`);
      }
    } catch (err) {
      console.error('Live fetch error:', err);
    } finally {
      setIsLiveFetching(false);
    }
  };

  // Handle Sending Test WhatsApp Notification
  const handleSendTestNotification = async (payload) => {
    try {
      const res = await fetch('/api/notifications/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(r => r.json());

      if (res.notification) {
        setNotifications(prev => [res.notification, ...prev]);
      }
    } catch (err) {
      console.error('Test notification error:', err);
    }
  };

  // Handle Simulating Incoming Recruiter Email
  const handleSimulateEmail = async (scenario, companyName) => {
    try {
      const res = await fetch('/api/emails/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario, companyName })
      }).then(r => r.json());

      if (res.success) {
        await loadData();
      }
    } catch (err) {
      console.error('Email simulation error:', err);
    }
  };

  // Handle Saving Profile
  const handleSaveProfile = async (newProfile) => {
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProfile)
      }).then(r => r.json());

      if (res.success) {
        setProfile(res.profile);
      }
    } catch (err) {
      console.error('Profile save error:', err);
    }
  };

  // Handle Re-scoring all jobs
  const handleReScoreAll = async () => {
    try {
      for (const j of jobs) {
        await fetch(`/api/jobs/${j.id}/re-evaluate`, { method: 'POST' });
      }
      await loadData();
    } catch (err) {
      console.error('Re-score error:', err);
    }
  };

  // Handle Updating Settings
  const handleUpdateSettings = async (newSettings) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      }).then(r => r.json());

      if (res.success) {
        setSettings(res.settings);
      }
    } catch (err) {
      console.error('Settings save error:', err);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    window.open('/api/sheets/export-csv', '_blank');
  };

  // Sync Google Sheets
  const handleSyncSheets = async () => {
    try {
      return await fetch('/api/sheets/sync', { method: 'POST' }).then(r => r.json());
    } catch (err) {
      return { synced: false, message: err.message };
    }
  };

  // Filter Jobs
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
    const matchesPortal = portalFilter === 'all' || job.portal.toLowerCase() === portalFilter.toLowerCase();
    
    let matchesRole = true;
    if (roleFilter === 'frontend') {
      matchesRole = /frontend|front-end|react|javascript|ui/i.test(job.title);
    } else if (roleFilter === 'support') {
      matchesRole = /customer support|customer service|tech support|technical support/i.test(job.title);
    }

    const matchesScore = (job.matchScore || 0) >= minScore;

    return matchesSearch && matchesStatus && matchesPortal && matchesRole && matchesScore;
  });

  const shortlistedCount = filteredJobs.filter(j => j.status === 'shortlisted').length;

  return (
    <div className="app-container">
      {/* Top Navigation */}
      <Navbar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        agentStatus={agentStatus}
        onScan={handleScan}
        isScanning={isScanning}
        onExportCSV={handleExportCSV}
      />

      <main className="main-wrapper">
        {/* TAB 1: JOB RADAR & APPLY */}
        {activeTab === 'jobs' && (
          <div>
            {/* Control & Search Bar */}
            <div className="glass-panel control-bar">
              <div className="search-input-wrap">
                <Search size={16} />
                <input 
                  type="text" 
                  id="job-search-input"
                  placeholder="Search by company, role (e.g. React, Customer Support), or location (Noida)..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="filter-group">
                {/* Status Filter */}
                <select 
                  className="filter-select"
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses ({jobs.length})</option>
                  <option value="shortlisted">⭐ Shortlisted</option>
                  <option value="applied">✅ Applied</option>
                  <option value="interview">🎉 Interview</option>
                </select>

                {/* Role Track Filter */}
                <select 
                  className="filter-select"
                  value={roleFilter}
                  onChange={e => setRoleFilter(e.target.value)}
                >
                  <option value="all">All Tracks (Frontend & Support)</option>
                  <option value="frontend">💻 Frontend Developer</option>
                  <option value="support">🎧 Customer Support</option>
                </select>

                {/* Portal Filter */}
                <select 
                  className="filter-select"
                  value={portalFilter}
                  onChange={e => setPortalFilter(e.target.value)}
                >
                  <option value="all">All Portals</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="naukri">Naukri.com</option>
                  <option value="indeed">Indeed</option>
                  <option value="apna">Apna</option>
                </select>

                {/* Min Score Filter */}
                <select 
                  className="filter-select"
                  value={minScore}
                  onChange={e => setMinScore(Number(e.target.value))}
                >
                  <option value="50">Min 50% Match</option>
                  <option value="70">Min 70% Match</option>
                  <option value="85">Min 85% High Match</option>
                  <option value="90">Top 90%+ Matches</option>
                </select>

                <button 
                  onClick={handleLiveFetch}
                  disabled={isLiveFetching}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8' }}
                  title="Fetch fresh live jobs from open remote job APIs"
                >
                  <Zap size={14} className={isLiveFetching ? 'animate-spin' : ''} />
                  <span>{isLiveFetching ? 'Fetching Live...' : '⚡ Live External Radar'}</span>
                </button>

                {shortlistedCount > 0 && (
                  <button 
                    id="btn-bulk-approve"
                    className="btn btn-whatsapp btn-sm"
                    onClick={handleBulkApply}
                    title="Bulk Approve & Apply"
                  >
                    <Send size={14} />
                    <span>Approve All Shortlisted ({shortlistedCount})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Jobs Grid */}
            {filteredJobs.length === 0 ? (
              <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-dim)' }}>
                <Briefcase size={48} style={{ opacity: 0.3, marginBottom: '12px' }} />
                <h3 style={{ color: '#ffffff', marginBottom: '6px' }}>No matching jobs found</h3>
                <p style={{ fontSize: '0.88rem' }}>Try clearing your filters or click "Scan Portals" or "Live External Radar" above.</p>
              </div>
            ) : (
              <div className="jobs-grid">
                {filteredJobs.map(job => (
                  <JobCard 
                    key={job.id} 
                    job={job}
                    onApply={handleApplyJob}
                    onViewPacket={setSelectedPacketJob}
                    onStartInterview={handleStartInterview}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 0: VOICE AGENT & MOCK INTERVIEW COACH */}
        {activeTab === 'voice' && (
          <VoiceAssistant 
            onRefreshData={loadData} 
            initialMode={voiceAssistantMode}
            initialTrack={voiceCoachRole}
          />
        )}

        {/* TAB: VISUAL KANBAN PIPELINE */}
        {activeTab === 'kanban' && (
          <KanbanBoard 
            jobs={jobs}
            onStageChange={handleStageChange}
            onSelectPacketJob={setSelectedPacketJob}
            onStartInterview={handleStartInterview}
            onAddJob={handleAddCustomJob}
            onWhatsAppAlert={handleApplyJob}
          />
        )}

        {/* TAB: 1-CLICK FORM AUTOFILL & BOOKMARKLET */}
        {activeTab === 'autofill' && (
          <AutofillToolkit profile={profile} />
        )}

        {/* TAB 2: WHATSAPP NOTIFICATION HUB */}
        {activeTab === 'whatsapp' && (
          <WhatsAppHub 
            notifications={notifications}
            onSendTestNotification={handleSendTestNotification}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            profile={profile}
          />
        )}

        {/* TAB 3: RECRUITER RADAR */}
        {activeTab === 'emails' && (
          <EmailTracker 
            emails={emails}
            onSimulateEmail={handleSimulateEmail}
            onRefresh={loadData}
          />
        )}

        {/* TAB 4: TRACKER & SHEETS */}
        {activeTab === 'tracker' && (
          <StatsTracker 
            jobs={jobs}
            agentLogs={agentStatus.latestLogs || []}
            onExportCSV={handleExportCSV}
            onSyncSheets={handleSyncSheets}
          />
        )}

        {/* TAB: n8n CONNECT */}
        {activeTab === 'n8n' && (
          <N8nHub />
        )}

        {/* TAB 5: PROFILE SETTINGS */}
        {activeTab === 'profile' && (
          <ProfileSettings 
            profile={profile}
            onSaveProfile={handleSaveProfile}
            onReScoreAll={handleReScoreAll}
          />
        )}
      </main>

      {/* Application Packet Modal with ATS Resume Studio & Cold Emailer */}
      {selectedPacketJob && (
        <ApplicationPacketModal 
          job={selectedPacketJob}
          profile={profile}
          onClose={() => setSelectedPacketJob(null)}
          onApply={handleApplyJob}
        />
      )}
    </div>
  );
}

export default App;
