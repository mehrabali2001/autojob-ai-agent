import React, { useState } from 'react';
import { 
  Columns3, 
  Plus, 
  ExternalLink, 
  MessageSquare, 
  Sparkles, 
  GraduationCap, 
  Mail, 
  MapPin, 
  Building2, 
  Banknote, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Clock, 
  X
} from 'lucide-react';

const STAGES = [
  { id: 'discovered', label: 'Discovered', color: '#6366f1', badgeClass: 'badge-status-discovered' },
  { id: 'applied', label: 'Applied', color: '#38bdf8', badgeClass: 'badge-status-applied' },
  { id: 'shortlisted', label: 'Shortlisted', color: '#f59e0b', badgeClass: 'badge-status-shortlisted' },
  { id: 'interview', label: 'Interview Scheduled', color: '#a855f7', badgeClass: 'badge-status-interview' },
  { id: 'offer', label: 'Offer Received 🎉', color: '#34d399', badgeClass: 'badge-status-offered' },
  { id: 'rejected', label: 'Archived / Closed', color: '#64748b', badgeClass: 'badge-status-rejected' }
];

export default function KanbanBoard({ 
  jobs = [], 
  onStageChange, 
  onSelectPacketJob, 
  onStartInterview, 
  onAddJob,
  onWhatsAppAlert 
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newJobData, setNewJobData] = useState({
    title: '',
    company: '',
    location: 'Noida, Sector 62',
    portal: 'Direct / Referral',
    salary: '₹5.5 - 7.5 LPA',
    experience: '0-2 Years',
    isRemote: false,
    description: '',
    skillsRequired: 'React.js, JavaScript, HTML5, CSS3, REST APIs',
    status: 'discovered'
  });

  const handleStageMove = async (jobId, newStage) => {
    if (onStageChange) {
      await onStageChange(jobId, newStage);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!newJobData.title || !newJobData.company) return;
    if (onAddJob) {
      await onAddJob(newJobData);
      setShowAddModal(false);
      setNewJobData({
        title: '',
        company: '',
        location: 'Noida, Sector 62',
        portal: 'Direct / Referral',
        salary: '₹5.5 - 7.5 LPA',
        experience: '0-2 Years',
        isRemote: false,
        description: '',
        skillsRequired: 'React.js, JavaScript, HTML5, CSS3, REST APIs',
        status: 'discovered'
      });
    }
  };

  const getJobsByStage = (stageId) => {
    return jobs.filter(j => (j.status || 'discovered') === stageId);
  };

  return (
    <div className="kanban-container">
      {/* Kanban Header & Controls */}
      <div className="kanban-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.2rem' }}>📋</span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>
              Visual Job Pipeline & Kanban Tracker
            </h2>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: '4px 0 0 0' }}>
            Track Mehrab Ali's applications through every hiring stage with real-time status transitions.
          </p>
        </div>

        <button 
          onClick={() => setShowAddModal(true)} 
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} />
          <span>Add Referral / Custom Job</span>
        </button>
      </div>

      {/* Kanban Board Columns Grid */}
      <div className="kanban-board-scroll">
        <div className="kanban-columns">
          {STAGES.map((stage, colIdx) => {
            const stageJobs = getJobsByStage(stage.id);
            return (
              <div key={stage.id} className="kanban-column">
                {/* Column Header */}
                <div className="kanban-col-header" style={{ borderTop: `3px solid ${stage.color}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#ffffff' }}>
                      {stage.label}
                    </span>
                    <span className="kanban-col-count" style={{ background: `${stage.color}22`, color: stage.color }}>
                      {stageJobs.length}
                    </span>
                  </div>
                </div>

                {/* Column Cards */}
                <div className="kanban-col-body">
                  {stageJobs.length === 0 ? (
                    <div className="kanban-empty-state">
                      <span>No jobs in {stage.label}</span>
                    </div>
                  ) : (
                    stageJobs.map(job => (
                      <div key={job.id} className="kanban-card">
                        {/* Card Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                          <span className={`badge badge-${(job.portal || 'direct').toLowerCase()}`} style={{ fontSize: '0.68rem', padding: '2px 6px' }}>
                            {job.portal || 'Direct'}
                          </span>
                          <span className="badge badge-match-high" style={{ fontSize: '0.7rem' }}>
                            {job.matchScore || 85}% Fit
                          </span>
                        </div>

                        {/* Title & Company */}
                        <h4 className="kanban-card-title">{job.title}</h4>
                        <div className="kanban-card-meta">
                          <Building2 size={13} color="var(--accent-cyan)" />
                          <span style={{ fontWeight: '600', color: '#e2e8f0' }}>{job.company}</span>
                        </div>
                        <div className="kanban-card-meta">
                          <MapPin size={13} />
                          <span>{job.location}</span>
                        </div>
                        <div className="kanban-card-meta">
                          <Banknote size={13} color="var(--accent-emerald)" />
                          <span style={{ color: '#34d399', fontWeight: '500' }}>{job.salary}</span>
                        </div>

                        {/* Skills Snippet */}
                        {job.matchedSkills && job.matchedSkills.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', margin: '8px 0' }}>
                            {job.matchedSkills.slice(0, 3).map((s, idx) => (
                              <span key={idx} style={{ 
                                fontSize: '0.68rem', 
                                background: 'rgba(99, 102, 241, 0.15)', 
                                color: '#a5b4fc', 
                                padding: '2px 6px', 
                                borderRadius: '4px' 
                              }}>
                                {s}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Action Buttons Row */}
                        <div className="kanban-card-actions">
                          <button 
                            onClick={() => onSelectPacketJob(job)}
                            className="btn btn-secondary btn-sm"
                            title="Open Application Packet & ATS Resume"
                            style={{ flex: 1, padding: '4px 6px', fontSize: '0.72rem' }}
                          >
                            <Sparkles size={12} color="#818cf8" />
                            <span>Packet</span>
                          </button>

                          <button 
                            onClick={() => onStartInterview(job)}
                            className="btn btn-secondary btn-sm"
                            title="Start AI Mock Interview Coach for this role"
                            style={{ flex: 1, padding: '4px 6px', fontSize: '0.72rem', color: '#38bdf8' }}
                          >
                            <GraduationCap size={12} color="#38bdf8" />
                            <span>Mock</span>
                          </button>

                          {job.applyUrl && (
                            <a 
                              href={job.applyUrl} 
                              target="_blank" 
                              rel="noreferrer"
                              className="btn btn-secondary btn-sm"
                              title="Open Portal URL"
                              style={{ padding: '4px 8px' }}
                            >
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>

                        {/* Stage Transition Control */}
                        <div className="kanban-stage-transitions">
                          {colIdx > 0 && (
                            <button 
                              onClick={() => handleStageMove(job.id, STAGES[colIdx - 1].id)}
                              className="kanban-move-btn"
                              title={`Move back to ${STAGES[colIdx - 1].label}`}
                            >
                              <ChevronLeft size={13} />
                              <span>{STAGES[colIdx - 1].label.split(' ')[0]}</span>
                            </button>
                          )}

                          {colIdx < STAGES.length - 1 && (
                            <button 
                              onClick={() => handleStageMove(job.id, STAGES[colIdx + 1].id)}
                              className="kanban-move-btn kanban-move-forward"
                              title={`Advance to ${STAGES[colIdx + 1].label}`}
                            >
                              <span>{STAGES[colIdx + 1].label.split(' ')[0]}</span>
                              <ChevronRight size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Custom Job Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Plus size={18} color="var(--accent-cyan)" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>
                  Add Referral / Off-Campus Job
                </h3>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="btn btn-secondary btn-sm"
                style={{ borderRadius: '50%', width: '32px', height: '32px', padding: 0 }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateJob}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label className="input-label">Role / Job Title *</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    required
                    placeholder="e.g. Frontend Developer" 
                    value={newJobData.title}
                    onChange={e => setNewJobData({ ...newJobData, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="input-label">Company Name *</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    required
                    placeholder="e.g. Paytm, Zomato" 
                    value={newJobData.company}
                    onChange={e => setNewJobData({ ...newJobData, company: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label className="input-label">Location</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={newJobData.location}
                    onChange={e => setNewJobData({ ...newJobData, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className="input-label">Expected Salary / CTC</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={newJobData.salary}
                    onChange={e => setNewJobData({ ...newJobData, salary: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label className="input-label">Portal / Source</label>
                  <select 
                    className="input-field"
                    value={newJobData.portal}
                    onChange={e => setNewJobData({ ...newJobData, portal: e.target.value })}
                  >
                    <option value="Direct Referral">Direct Referral / HR Contact</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Naukri">Naukri.com</option>
                    <option value="Indeed">Indeed</option>
                    <option value="Apna">Apna App</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">Initial Stage</label>
                  <select 
                    className="input-field"
                    value={newJobData.status}
                    onChange={e => setNewJobData({ ...newJobData, status: e.target.value })}
                  >
                    <option value="discovered">Discovered</option>
                    <option value="applied">Applied</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interview">Interview Scheduled</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label className="input-label">Required Skills (Comma separated)</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={newJobData.skillsRequired}
                  onChange={e => setNewJobData({ ...newJobData, skillsRequired: e.target.value })}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label className="input-label">Job Description / Recruiter Notes</label>
                <textarea 
                  className="input-field" 
                  rows={3} 
                  placeholder="Paste job details or referral contact notes..."
                  value={newJobData.description}
                  onChange={e => setNewJobData({ ...newJobData, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)} 
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save to Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
