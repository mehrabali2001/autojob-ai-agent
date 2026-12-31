import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  Copy, 
  Send, 
  ExternalLink, 
  Sparkles, 
  Building2, 
  MapPin, 
  Banknote, 
  FileText, 
  Printer, 
  Mail, 
  Check, 
  Share2,
  Briefcase
} from 'lucide-react';

export default function ApplicationPacketModal({ job, onClose, onApply, profile = {} }) {
  const [modalTab, setModalTab] = useState('overview'); // 'overview' | 'resume' | 'cold_email'
  const [copiedCover, setCopiedCover] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [copiedResume, setCopiedResume] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  // Cold Email Sender State
  const [recruiterEmail, setRecruiterEmail] = useState(`careers@${(job?.company || 'company').toLowerCase().replace(/[^a-z0-9]/g, '')}.com`);
  const [emailSubject, setEmailSubject] = useState(`Application: ${job?.title} - Md Mehrab Ali (B.Tech CSE)`);
  const [emailBody, setEmailBody] = useState(job?.quickColdPitch || '');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSentStatus, setEmailSentStatus] = useState(null);

  if (!job) return null;

  const candidateName = profile.name || "Md Mehrab Ali";
  const candidateEmail = profile.email || "candidate@example.com";
  const candidatePhone = profile.phone || "+91 XXXXXXXXXX";
  const candidateEducation = profile.education || "B.Tech in Computer Science and Engineering (CSE)";
  const candidateLocation = "Noida / Delhi NCR (Open to Remote)";

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'cover') {
      setCopiedCover(true);
      setTimeout(() => setCopiedCover(false), 2000);
    } else if (type === 'pitch') {
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    } else if (type === 'resume') {
      setCopiedResume(true);
      setTimeout(() => setCopiedResume(false), 2000);
    }
  };

  const handleApplyClick = async () => {
    setIsApplying(true);
    await onApply(job.id);
    setIsApplying(false);
    onClose();
  };

  const handleSendColdEmail = async () => {
    setIsSendingEmail(true);
    try {
      const res = await fetch('/api/cold-email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: recruiterEmail,
          company: job.company,
          role: job.title,
          subject: emailSubject,
          body: emailBody
        })
      }).then(r => r.json());

      setEmailSentStatus(res);
    } catch (err) {
      console.error('Email send error:', err);
    } finally {
      setIsSendingEmail(false);
    }
  };

  const openGmailCompose = () => {
    const encTo = encodeURIComponent(recruiterEmail || '');
    const encSub = encodeURIComponent(emailSubject || '');
    const encBody = encodeURIComponent(emailBody || '');
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encTo}&su=${encSub}&body=${encBody}`, '_blank');
  };

  // Plain Text ATS Resume Representation for Copying
  const plainTextResume = `${candidateName}
Email: ${candidateEmail} | Phone: ${candidatePhone} | Location: ${candidateLocation}
LinkedIn: https://linkedin.com/in/mehrab-ali | GitHub: https://github.com/mehrab-ali

TARGET ROLE: ${job.title} at ${job.company}

PROFESSIONAL SUMMARY:
Proactive B.Tech Computer Science and Engineering graduate with verified hands-on expertise in Frontend Development (React.js, JavaScript, modern UI/UX) and Customer Support / Relationship Management. Proven record in diagnosing client issues, maintaining high CRM ticket satisfaction, and architecting responsive web applications.

CORE SKILLS:
- Frontend: React.js, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, REST APIs, Git, Redux
- Support & Operations: CRM Workflows, Zendesk, Customer Issue Resolution, SLA Management, Escalations
- Target Matched Skills: ${(job.matchedSkills || []).join(', ')}

EDUCATION:
${candidateEducation}

KEY PROJECTS:
1. AutoJob AI — Autonomous Voice & Job Search Agent
   - Engineered full-stack agent with Speech Recognition, automated Chrome portal navigation, and WhatsApp notification dispatch.
2. Responsive Web Dashboards & Support Helpdesks
   - Built modular React.js user interfaces with real-time API integrations and state management.`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '780px' }}>
        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className={`badge badge-${job.portal.toLowerCase()}`}>
                {job.portal}
              </span>
              <span className="badge badge-match-high">
                {job.matchScore}% Resume Fit
              </span>
              {job.isRemote && (
                <span className="badge badge-status-shortlisted">Remote</span>
              )}
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>
              {job.title}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: 'var(--text-muted)', fontSize: '0.86rem', marginTop: '6px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Building2 size={15} color="var(--accent-cyan)" /> {job.company}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={15} /> {job.location}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Banknote size={15} color="var(--accent-emerald)" /> {job.salary}
              </span>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: '50%', width: '36px', height: '36px', padding: 0 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Navigation Subtabs */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', marginBottom: '16px' }}>
          <button
            className={`btn btn-sm ${modalTab === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setModalTab('overview')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Sparkles size={14} />
            <span>AI Packet & Cover Letter</span>
          </button>

          <button
            className={`btn btn-sm ${modalTab === 'resume' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setModalTab('resume')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <FileText size={14} />
            <span>Tailored ATS Resume</span>
          </button>

          <button
            className={`btn btn-sm ${modalTab === 'cold_email' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setModalTab('cold_email')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', color: modalTab === 'cold_email' ? '#ffffff' : '#38bdf8' }}
          >
            <Mail size={14} />
            <span>1-Click Recruiter Cold Email</span>
          </button>
        </div>

        {/* ================================================================= */}
        {/* TAB 1: OVERVIEW & COVER LETTER */}
        {/* ================================================================= */}
        {modalTab === 'overview' && (
          <>
            {/* AI Fit Analysis Box */}
            <div style={{ 
              background: 'rgba(99, 102, 241, 0.08)', 
              border: '1px solid rgba(99, 102, 241, 0.25)', 
              borderRadius: 'var(--radius-md)', 
              padding: '14px',
              marginBottom: '16px' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', color: '#a5b4fc', marginBottom: '8px' }}>
                <Sparkles size={16} />
                <span>AI Resume Matching Insights</span>
              </div>

              <ul style={{ listStyle: 'none', paddingLeft: 0, margin: 0 }}>
                {job.matchReasons?.map((reason, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#e0e7ff', marginBottom: '4px' }}>
                    <CheckCircle2 size={14} color="#34d399" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cold Pitch Box */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <h4 style={{ fontSize: '0.86rem', color: '#ffffff', fontWeight: '600', margin: 0 }}>
                  ⚡ Quick Cold Pitch (LinkedIn InMail / WhatsApp)
                </h4>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => copyToClipboard(job.quickColdPitch, 'pitch')}
                >
                  <Copy size={13} />
                  <span>{copiedPitch ? 'Copied!' : 'Copy Pitch'}</span>
                </button>
              </div>
              <div style={{ 
                background: 'rgba(0, 0, 0, 0.35)', 
                border: '1px solid var(--border-subtle)', 
                borderRadius: 'var(--radius-sm)', 
                padding: '12px',
                fontSize: '0.84rem',
                color: '#d1d5db',
                lineHeight: 1.5 
              }}>
                {job.quickColdPitch}
              </div>
            </div>

            {/* Custom Cover Letter */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <h4 style={{ fontSize: '0.86rem', color: '#ffffff', fontWeight: '600', margin: 0 }}>
                  📄 Tailored Cover Letter (Customized for {job.company})
                </h4>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => copyToClipboard(job.customCoverLetter, 'cover')}
                >
                  <Copy size={13} />
                  <span>{copiedCover ? 'Copied!' : 'Copy Letter'}</span>
                </button>
              </div>
              <textarea 
                readOnly
                value={job.customCoverLetter}
                rows={6}
                style={{ 
                  width: '100%', 
                  background: 'rgba(0, 0, 0, 0.4)', 
                  border: '1px solid var(--border-subtle)', 
                  borderRadius: 'var(--radius-sm)', 
                  padding: '12px',
                  color: '#d1d5db',
                  fontSize: '0.84rem',
                  fontFamily: 'var(--font-body)',
                  lineHeight: 1.5,
                  resize: 'vertical'
                }}
              />
            </div>
          </>
        )}

        {/* ================================================================= */}
        {/* TAB 2: TAILORED ATS RESUME STUDIO */}
        {/* ================================================================= */}
        {modalTab === 'resume' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '0.85rem', color: '#38bdf8' }}>
                ATS-Optimized Resume formatted specifically for <strong>{job.company}</strong>
              </span>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={() => copyToClipboard(plainTextResume, 'resume')}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Copy size={13} />
                  <span>{copiedResume ? 'Copied!' : 'Copy Plain Text for ATS'}</span>
                </button>

                <button 
                  onClick={() => window.print()}
                  className="btn btn-primary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Printer size={13} />
                  <span>Print / Save PDF</span>
                </button>
              </div>
            </div>

            {/* Printable ATS Resume Paper */}
            <div className="printable-resume" style={{ 
              background: '#0f172a', 
              border: '1px solid #334155', 
              borderRadius: '8px', 
              padding: '24px', 
              color: '#f8fafc',
              maxHeight: '400px',
              overflowY: 'auto',
              fontFamily: 'Inter, sans-serif'
            }}>
              {/* Resume Header */}
              <div style={{ borderBottom: '2px solid #38bdf8', paddingBottom: '12px', marginBottom: '14px', textAlign: 'center' }}>
                <h1 style={{ fontSize: '1.4rem', fontWeight: '800', margin: '0 0 4px 0', color: '#ffffff' }}>{candidateName}</h1>
                <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  {candidateEmail} · {candidatePhone} · {candidateLocation}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#38bdf8', marginTop: '2px' }}>
                  linkedin.com/in/mehrab-ali · github.com/mehrab-ali
                </div>
              </div>

              {/* Target Focus */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', color: '#38bdf8', letterSpacing: '0.5px' }}>
                  Target Role: {job.title} — {job.company}
                </div>
                <p style={{ fontSize: '0.84rem', color: '#cbd5e1', lineHeight: '1.5', margin: '4px 0 0 0' }}>
                  Motivated B.Tech Computer Science and Engineering graduate with hands-on proficiency in Frontend Web Development (React.js, modern JavaScript) and Customer Support / Relationship Management. Proven record in diagnosing technical client issues, maintaining high SLA standards, and developing clean user interfaces.
                </p>
              </div>

              {/* Technical Skills */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', color: '#38bdf8', letterSpacing: '0.5px' }}>
                  Core Competencies & Keywords
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                  {(job.matchedSkills || ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'REST APIs', 'Git']).map((sk, idx) => (
                    <span key={idx} style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '2px 8px', borderRadius: '4px', fontSize: '0.78rem', fontWeight: '600' }}>
                      ✓ {sk}
                    </span>
                  ))}
                  <span style={{ background: 'rgba(255, 255, 255, 0.05)', color: '#e2e8f0', padding: '2px 8px', borderRadius: '4px', fontSize: '0.78rem' }}>Tailwind CSS</span>
                  <span style={{ background: 'rgba(255, 255, 255, 0.05)', color: '#e2e8f0', padding: '2px 8px', borderRadius: '4px', fontSize: '0.78rem' }}>Zendesk CRM</span>
                  <span style={{ background: 'rgba(255, 255, 255, 0.05)', color: '#e2e8f0', padding: '2px 8px', borderRadius: '4px', fontSize: '0.78rem' }}>SLA Management</span>
                </div>
              </div>

              {/* Education */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', color: '#38bdf8', letterSpacing: '0.5px' }}>
                  Education
                </div>
                <div style={{ fontSize: '0.84rem', fontWeight: '600', color: '#ffffff', marginTop: '4px' }}>
                  {candidateEducation}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                  Core coursework: Data Structures, Web Technologies, Database Systems, Computer Networks
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: 1-CLICK RECRUITER COLD EMAIL */}
        {/* ================================================================= */}
        {modalTab === 'cold_email' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: 'rgba(56, 189, 248, 0.08)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.25)', fontSize: '0.84rem', color: '#bae6fd' }}>
              Send a personalized direct cold email from <strong>candidate@example.com</strong> to the hiring team at <strong>{job.company}</strong>!
            </div>

            <div>
              <label className="input-label">Recruiter / HR Email Address:</label>
              <input 
                type="email" 
                className="input-field" 
                value={recruiterEmail}
                onChange={e => setRecruiterEmail(e.target.value)}
                placeholder="e.g. hr@company.com"
              />
            </div>

            <div>
              <label className="input-label">Subject Line:</label>
              <input 
                type="text" 
                className="input-field" 
                value={emailSubject}
                onChange={e => setEmailSubject(e.target.value)}
              />
            </div>

            <div>
              <label className="input-label">Personalized Pitch Body:</label>
              <textarea 
                className="input-field" 
                rows={5} 
                value={emailBody}
                onChange={e => setEmailBody(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <button 
                onClick={openGmailCompose}
                className="btn btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8' }}
              >
                <ExternalLink size={14} />
                <span>Open in Gmail Web Compose</span>
              </button>

              <button 
                onClick={handleSendColdEmail}
                disabled={isSendingEmail || !recruiterEmail.trim()}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Send size={15} />
                <span>{isSendingEmail ? 'Dispatching...' : 'Send via AI Agent'}</span>
              </button>
            </div>

            {emailSentStatus && (
              <div style={{ 
                padding: '12px', 
                borderRadius: '8px', 
                background: 'rgba(52, 211, 153, 0.1)', 
                border: '1px solid rgba(52, 211, 153, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '0.84rem',
                color: '#6ee7b7'
              }}>
                <CheckCircle2 size={18} color="#34d399" />
                <span>Cold pitch dispatched to <strong>{recruiterEmail}</strong>! Saved in your dispatch history.</span>
              </div>
            )}
          </div>
        )}

        {/* Modal Footer Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', marginTop: '16px' }}>
          <a 
            href={job.applyUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            <ExternalLink size={15} />
            <span>Open on {job.portal}</span>
          </a>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              onClick={onClose}
              className="btn btn-secondary"
            >
              Close
            </button>

            {job.status !== 'applied' && (
              <button 
                id="btn-modal-approve-apply"
                className="btn btn-whatsapp"
                onClick={handleApplyClick}
                disabled={isApplying}
              >
                <Send size={15} />
                <span>{isApplying ? 'Submitting...' : 'Approve & Apply (Send WhatsApp Alert)'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
