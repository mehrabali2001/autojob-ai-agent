import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Banknote, 
  Clock, 
  Send, 
  Sparkles, 
  ExternalLink,
  CheckCircle,
  FileText
} from 'lucide-react';

export default function JobCard({ job, onApply, onViewPacket, onUpdateStatus }) {
  const [applying, setApplying] = useState(false);

  const handleApply = async () => {
    setApplying(true);
    await onApply(job.id);
    setApplying(false);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'applied':
        return <span className="badge badge-status-applied">✅ Applied</span>;
      case 'interview':
        return <span className="badge badge-status-interview">🎉 Interview</span>;
      case 'assessment':
        return <span className="badge badge-match-med">📝 Assessment</span>;
      case 'rejected':
        return <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.4)' }}>Not Selected</span>;
      default:
        return <span className="badge badge-status-shortlisted">⭐ Shortlisted</span>;
    }
  };

  return (
    <div className="glass-panel job-card">
      {/* Top Header */}
      <div>
        <div className="job-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className={`badge badge-${job.portal.toLowerCase()}`}>
                {job.portal}
              </span>
              {getStatusBadge(job.status)}
            </div>
            <div className="job-company">{job.company}</div>
            <h3 className="job-title">{job.title}</h3>
          </div>

          <div className="score-badge">
            <span>{job.matchScore}%</span>
            <span className="score-label">Fit</span>
          </div>
        </div>

        {/* Metadata row */}
        <div className="job-meta-row">
          <span className="meta-item">
            <MapPin size={13} /> {job.location}
          </span>
          <span className="meta-item">
            <Banknote size={13} color="var(--accent-emerald)" /> {job.salary}
          </span>
          <span className="meta-item">
            <Clock size={13} /> {job.experience}
          </span>
        </div>

        {/* Short description */}
        <p className="job-desc">{job.description}</p>

        {/* Skills */}
        <div className="skills-tags">
          {job.matchedSkills?.slice(0, 4).map((skill, i) => (
            <span key={i} className="skill-tag matched">
              ✓ {skill}
            </span>
          ))}
          {job.skillsRequired?.filter(s => !job.matchedSkills?.includes(s)).slice(0, 2).map((skill, i) => (
            <span key={i} className="skill-tag">
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Action footer */}
      <div className="job-card-actions">
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => onViewPacket(job)}
            title="View AI Resume Analysis, ATS Resume & Cold Email"
          >
            <Sparkles size={13} color="var(--accent-cyan)" />
            <span>AI Packet</span>
          </button>

          {onStartInterview && (
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => onStartInterview(job)}
              title="Practice Mock Interview for this role"
              style={{ color: '#38bdf8' }}
            >
              <FileText size={13} color="#38bdf8" />
              <span>Mock</span>
            </button>
          )}

          <a 
            href={job.applyUrl} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn btn-secondary btn-sm"
            title="Open on Portal"
          >
            <ExternalLink size={13} />
          </a>
        </div>

        <div>
          {job.status === 'applied' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#60a5fa', fontWeight: '600' }}>
              <CheckCircle size={15} />
              <span>Applied</span>
            </div>
          ) : job.status === 'interview' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#fde047', fontWeight: '600' }}>
              <span>🎉 Interview Scheduled</span>
            </div>
          ) : (
            <button 
              id={`btn-apply-${job.id}`}
              className="btn btn-whatsapp btn-sm"
              onClick={handleApply}
              disabled={applying}
            >
              <Send size={13} />
              <span>{applying ? 'Applying...' : 'Approve & Apply'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
