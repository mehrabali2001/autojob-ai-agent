import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  ExternalLink, 
  Send,
  Zap,
  Info,
  Search,
  CheckCircle2,
  FileText
} from 'lucide-react';

export default function EmailTracker({ emails, onSimulateEmail, onRefresh }) {
  const [simulating, setSimulating] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState('sent'); // 'sent' | 'incoming'
  const [sentEmails, setSentEmails] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dispatcherConfig, setDispatcherConfig] = useState({ isConfigured: false, senderEmail: 'candidate@example.com', gmailAppPassword: '' });
  const [inputAppPassword, setInputAppPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isTestingEmail, setIsTestingEmail] = useState(false);
  const [testStatusMsg, setTestStatusMsg] = useState(null);

  const fetchSentEmails = async () => {
    try {
      const res = await fetch('/api/cold-email/logs').then(r => r.json());
      setSentEmails(res || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchDispatcherConfig = async () => {
    try {
      const res = await fetch('/api/cold-email/config').then(r => r.json());
      if (res) setDispatcherConfig(res);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchSentEmails();
    fetchDispatcherConfig();
  }, []);

  const handleSaveAppPassword = async () => {
    if (!inputAppPassword.trim()) return;
    setIsSavingPassword(true);
    setTestStatusMsg(null);
    try {
      const res = await fetch('/api/cold-email/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gmailAppPassword: inputAppPassword.trim(),
          senderEmail: dispatcherConfig.senderEmail || 'candidate@example.com'
        })
      }).then(r => r.json());

      if (res.config) {
        setDispatcherConfig(res.config);
        setInputAppPassword('');
        setTestStatusMsg({ type: 'success', message: '✅ Gmail App Password successfully save ho gaya hai! Ab agent aapke Gmail se directly background mein email bhej sakta hai.' });
      }
    } catch (err) {
      setTestStatusMsg({ type: 'error', message: 'Password save karne mein error aaya.' });
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleSendTestEmail = async () => {
    setIsTestingEmail(true);
    setTestStatusMsg(null);
    try {
      const res = await fetch('/api/cold-email/test-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetEmail: dispatcherConfig.senderEmail || 'candidate@example.com' })
      }).then(r => r.json());

      if (res.success) {
        setTestStatusMsg({ type: 'success', message: res.message || '✅ Test email aapke Gmail Inbox aur Sent folder mein deliver ho gaya hai!' });
        fetchSentEmails();
      } else {
        setTestStatusMsg({ type: 'error', message: res.error || 'Test email deliver nahi ho paya. Kripya check karein ki App Password sahi hai.' });
      }
    } catch (err) {
      setTestStatusMsg({ type: 'error', message: 'Test email request error.' });
    } finally {
      setIsTestingEmail(false);
    }
  };

  const handleSimulate = async (scenario, company) => {
    setSimulating(true);
    await onSimulateEmail(scenario, company);
    setSimulating(false);
  };

  const getCategoryBadge = (category) => {
    switch (category) {
      case 'INTERVIEW_INVITE':
        return <span className="badge badge-status-interview">🎉 Interview Invitation</span>;
      case 'ASSESSMENT_TEST':
        return <span className="badge badge-match-high">💻 Assessment / Coding Test</span>;
      case 'SHORTLISTED':
        return <span className="badge badge-status-shortlisted">⭐ Profile Shortlisted</span>;
      case 'REJECTION':
        return <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.4)' }}>Not Moving Forward</span>;
      default:
        return <span className="badge badge-status-applied">📩 Application Acknowledged</span>;
    }
  };

  const filteredSent = sentEmails.filter(e => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (e.company || '').toLowerCase().includes(q) ||
      (e.role || '').toLowerCase().includes(q) ||
      (e.to || '').toLowerCase().includes(q) ||
      (e.subject || '').toLowerCase().includes(q)
    );
  });

  return (
    <div>
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.2)', color: '#a5b4fc', border: '1px solid rgba(99, 102, 241, 0.4)' }}>
                AI Recruiter Radar & Dispatcher
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                User: <strong style={{ color: '#ffffff' }}>Mehrab Ali (candidate@example.com)</strong>
              </span>
            </div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>
              Recruiter Email Center & Dispatch Audit
            </h2>
            <p style={{ fontSize: '0.86rem', color: '#9ca3af', maxWidth: '750px', marginTop: '6px' }}>
              Yahan aap agent dwara bheje gaye sabhi cold applications, HR recruiter emails, subject line, cover letter body aur Gmail links check kar sakte hain.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => {
                fetchSentEmails();
                if (onRefresh) onRefresh();
              }}
            >
              <Clock size={14} />
              <span>Refresh Logs</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button
          className={`btn ${activeSubTab === 'sent' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', borderRadius: '8px', fontWeight: '700' }}
          onClick={() => { setActiveSubTab('sent'); fetchSentEmails(); }}
        >
          <Send size={15} />
          <span>🚀 Dispatched HR Cold Emails ({sentEmails.length})</span>
        </button>

        <button
          className={`btn ${activeSubTab === 'incoming' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', borderRadius: '8px' }}
          onClick={() => setActiveSubTab('incoming')}
        >
          <Mail size={15} />
          <span>📩 Incoming Recruiter Responses & Simulator ({emails.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: SENT COLD APPLICATION EMAILS */}
      {/* ========================================================================= */}
      {activeSubTab === 'sent' && (
        <div>
          {/* Gmail Sent Folder & Real SMTP Connection Panel */}
          <div className="glass-panel" style={{ 
            padding: '20px', 
            marginBottom: '20px', 
            borderRadius: '12px',
            border: dispatcherConfig.isConfigured ? '1px solid rgba(16, 185, 129, 0.45)' : '1px solid rgba(245, 158, 11, 0.45)',
            background: dispatcherConfig.isConfigured 
              ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(15, 23, 42, 0.8) 100%)'
              : 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(15, 23, 42, 0.8) 100%)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <Mail size={18} color={dispatcherConfig.isConfigured ? '#34d399' : '#f59e0b'} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                    {dispatcherConfig.isConfigured ? '✅ Real Gmail SMTP Connected' : '⚡ Gmail Sent Folder & Direct Delivery Settings'}
                  </h3>
                  <span className="badge" style={{ 
                    fontSize: '0.7rem', 
                    background: dispatcherConfig.isConfigured ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.25)',
                    color: dispatcherConfig.isConfigured ? '#34d399' : '#fde68a'
                  }}>
                    {dispatcherConfig.isConfigured ? 'Direct Background Sent Active' : 'Pre-filled 1-Click Mode'}
                  </span>
                </div>
                <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: 0, maxWidth: '750px', lineHeight: '1.5' }}>
                  {dispatcherConfig.isConfigured 
                    ? `Aapka real Gmail (${dispatcherConfig.senderEmail}) connected hai. Har cold email direct Google SMTP se dispatch ho raha hai aur aapke Gmail "Sent" folder aur Inbox dono mein automatically save hota hai!`
                    : `Agar aap chahte hain ki agent bina click kiye background mein direct aapke Gmail se email bheje aur aapke "Sent (भेजे गए)" folder mein show ho, to niche 16-character Google App Password daalkar Connect karein.`
                  }
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {dispatcherConfig.isConfigured && (
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ fontSize: '0.78rem', padding: '6px 14px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                    onClick={handleSendTestEmail}
                    disabled={isTestingEmail}
                  >
                    <span>{isTestingEmail ? 'Sending Test...' : '🧪 Send Test Email to Myself'}</span>
                  </button>
                )}
                <a
                  href="https://myaccount.google.com/apppasswords"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '0.78rem', padding: '6px 14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <span>Google App Passwords Khushi Se Banayein</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>

            {/* Test Status Feedback Banner */}
            {testStatusMsg && (
              <div style={{ 
                padding: '10px 14px', 
                borderRadius: '8px', 
                marginBottom: '14px', 
                fontSize: '0.82rem',
                background: testStatusMsg.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                border: testStatusMsg.type === 'success' ? '1px solid #10b981' : '1px solid #ef4444',
                color: testStatusMsg.type === 'success' ? '#34d399' : '#f87171'
              }}>
                {testStatusMsg.message}
              </div>
            )}

            {/* Inline Google App Password Configuration */}
            <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#e2e8f0', marginBottom: '8px' }}>
                {dispatcherConfig.isConfigured ? 'Change / Update Google App Password:' : 'Connect Google App Password (2 Minute Setup):'}
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="password"
                  placeholder="Paste 16-character Google App Password (e.g. abcd efgh ijkl mnop)..."
                  value={inputAppPassword}
                  onChange={e => setInputAppPassword(e.target.value)}
                  className="filter-select"
                  style={{ flex: 1, minWidth: '280px', padding: '8px 14px', fontSize: '0.84rem' }}
                />
                <button
                  className="btn btn-primary btn-sm"
                  style={{ padding: '8px 18px', fontWeight: '700' }}
                  onClick={handleSaveAppPassword}
                  disabled={isSavingPassword || !inputAppPassword.trim()}
                >
                  <span>{isSavingPassword ? 'Connecting...' : 'Save & Connect Gmail'}</span>
                </button>
              </div>
              <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '6px' }}>
                💡 <em>Steps: Google Account ➔ Security ➔ 2-Step Verification ON karein ➔ App Passwords search karein ➔ App Name: "JobAgent" ➔ 16-digit code yahan paste karein.</em>
              </div>
            </div>
          </div>

          {/* Summary Stats & Search Bar */}
          <div className="glass-panel" style={{ padding: '16px 20px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span className="badge badge-match-high" style={{ fontSize: '0.82rem', padding: '5px 12px' }}>
                Total Emails Sent: {sentEmails.length}
              </span>
              <span style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
                Sender: <strong style={{ color: '#38bdf8' }}>candidate@example.com</strong>
              </span>
              <span style={{ fontSize: '0.84rem', color: '#34d399' }}>
                ✓ WhatsApp Confirmations: Active (+91 XXXXXXXXXX)
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '260px' }}>
              <Search size={15} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search by company or role..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="filter-select"
                style={{ padding: '6px 12px', fontSize: '0.82rem', width: '100%' }}
              />
            </div>
          </div>

          {/* List of Sent Cold Emails */}
          {filteredSent.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-dim)' }}>
              <Send size={44} style={{ opacity: 0.3, marginBottom: '14px' }} />
              <h3 style={{ color: '#ffffff', fontSize: '1.1rem', marginBottom: '6px' }}>No Cold Emails Sent Yet</h3>
              <p style={{ fontSize: '0.84rem', maxWidth: '500px', margin: '0 auto' }}>
                Voice Assistant mein bolkar <em>"Sabhi company mein apply kardo agent khud apply kare aur company ko automatically email bhi kare"</em> execute karein!
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {filteredSent.map((item, idx) => (
                <div 
                  key={item.id || idx}
                  className="glass-panel"
                  style={{ 
                    padding: '18px 20px',
                    borderRadius: '10px',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    background: 'rgba(15, 23, 42, 0.85)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <span style={{ fontWeight: '800', color: '#ffffff', fontSize: '0.98rem' }}>
                          {item.company}
                        </span>
                        <span style={{ color: '#93c5fd', fontSize: '0.88rem' }}>— {item.role}</span>
                        <span className="badge" style={{ 
                          fontSize: '0.7rem', 
                          padding: '3px 8px',
                          background: item.isRealSmtpSent ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.25)',
                          color: item.isRealSmtpSent ? '#34d399' : '#fde68a'
                        }}>
                          {item.isRealSmtpSent ? '✓ Real Gmail SMTP Delivered' : '⚡ 1-Click Gmail Ready'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <span>To: <strong style={{ color: '#38bdf8' }}>{item.to}</strong></span>
                        <span>From: <strong>{item.senderEmail || 'candidate@example.com'}</strong></span>
                        <span>Time: {item.formattedTime || new Date(item.timestamp).toLocaleTimeString('en-IN')}, {item.formattedDate || new Date(item.timestamp).toLocaleDateString('en-IN')}</span>
                      </div>
                    </div>

                    {item.gmailComposeUrl && (
                      <a 
                        href={item.gmailComposeUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="btn btn-primary btn-sm"
                        style={{ 
                          fontSize: '0.82rem', 
                          padding: '8px 18px', 
                          background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
                          boxShadow: '0 4px 12px rgba(2, 132, 199, 0.4)',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontWeight: '700',
                          borderRadius: '8px'
                        }}
                        title="Click to open pre-filled email in Gmail and send to record directly in your Sent folder"
                      >
                        <ExternalLink size={13} />
                        <span>🚀 Open & Send in Gmail (Direct Sent Folder Mein Jayega)</span>
                      </a>
                    )}
                  </div>

                  <div style={{ background: 'rgba(0, 0, 0, 0.35)', padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: '700', color: '#f1f5f9', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={14} color="#38bdf8" />
                      <span>Subject: {item.subject}</span>
                    </div>
                    <pre style={{ 
                      whiteSpace: 'pre-wrap', 
                      fontFamily: 'inherit', 
                      fontSize: '0.8rem', 
                      color: '#cbd5e1', 
                      margin: 0,
                      lineHeight: '1.45',
                      maxHeight: '120px',
                      overflowY: 'auto'
                    }}>
                      {item.body}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: INCOMING RECRUITER RESPONSES & SIMULATOR */}
      {/* ========================================================================= */}
      {activeSubTab === 'incoming' && (
        <div>
          {/* Simulator Test Panel */}
          <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#ffffff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={16} color="var(--accent-amber)" />
              <span>Test Recruiter Inflow Simulator (Simulate Incoming Emails)</span>
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Click any scenario below to simulate an incoming recruiter email and watch the AI classify it and trigger a real-time WhatsApp alert:
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <button 
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', padding: '14px', borderLeft: '4px solid #f59e0b' }}
                disabled={simulating}
                onClick={() => handleSimulate('interview', 'Paytm')}
              >
                <div>
                  <div style={{ fontWeight: '600', color: '#fde047', fontSize: '0.86rem' }}>
                    🎉 Simulate Interview Call
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Paytm · Round 1 Technical Discussion
                  </div>
                </div>
              </button>

              <button 
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', padding: '14px', borderLeft: '4px solid #06b6d4' }}
                disabled={simulating}
                onClick={() => handleSimulate('assessment', 'Zomato')}
              >
                <div>
                  <div style={{ fontWeight: '600', color: '#67e8f9', fontSize: '0.86rem' }}>
                    💻 Simulate Assessment Test
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Zomato · HackerRank UI Test Link
                  </div>
                </div>
              </button>

              <button 
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', padding: '14px', borderLeft: '4px solid #8b5cf6' }}
                disabled={simulating}
                onClick={() => handleSimulate('shortlist', 'Swiggy')}
              >
                <div>
                  <div style={{ fontWeight: '600', color: '#c084fc', fontSize: '0.86rem' }}>
                    ⭐ Simulate Shortlist Call
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Swiggy · Customer Operations Team
                  </div>
                </div>
              </button>

              <button 
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', padding: '14px', borderLeft: '4px solid #ef4444' }}
                disabled={simulating}
                onClick={() => handleSimulate('rejection', 'Concentrix')}
              >
                <div>
                  <div style={{ fontWeight: '600', color: '#f87171', fontSize: '0.86rem' }}>
                    📩 Simulate Status Update
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Concentrix · Position Filled
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Recruiter Emails Feed */}
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#ffffff', marginBottom: '16px' }}>
              Incoming Recruiter Emails & Responses ({emails.length})
            </h3>

            {emails.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-dim)' }}>
                <Mail size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
                <p>No recruiter emails received yet.</p>
                <p style={{ fontSize: '0.8rem' }}>Click one of the simulation buttons above to test the AI classifier and WhatsApp alert!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {emails.map((email, idx) => (
                  <div 
                    key={email.id || idx} 
                    style={{ 
                      background: 'rgba(0,0,0,0.25)', 
                      border: '1px solid var(--border-subtle)', 
                      borderRadius: 'var(--radius-md)', 
                      padding: '18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          {getCategoryBadge(email.category)}
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            From: <strong style={{ color: '#ffffff' }}>{email.sender}</strong> ({email.company})
                          </span>
                        </div>
                        <h4 style={{ fontSize: '0.98rem', fontWeight: '600', color: '#ffffff' }}>
                          {email.subject}
                        </h4>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                        {new Date(email.receivedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}, {new Date(email.receivedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.85rem', color: '#d1d5db', lineHeight: 1.5, background: 'rgba(0,0,0,0.2)', padding: '10px 12px', borderRadius: 'var(--radius-sm)' }}>
                      {email.body}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', paddingTop: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Info size={14} color="var(--accent-cyan)" />
                        <span>Agent Action: <strong style={{ color: '#e0e7ff' }}>{email.actionRequired}</strong></span>
                      </div>
                      <span style={{ color: '#34d399', fontWeight: '500' }}>
                        ✓ WhatsApp Alert Sent
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Integration Guide Box */}
          <div className="glass-panel" style={{ padding: '20px 24px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: '#ffffff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={16} color="var(--accent-cyan)" />
              <span>How to Connect Your Real Gmail to this Agent</span>
            </h4>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              You can connect your real Gmail mailbox in 2 minutes:
              <br />
              1. Use an <strong>n8n workflow</strong> or <strong>Make/Zapier</strong> with a trigger: <em>"New Email in Gmail with label 'Job' or keywords 'interview / application / test'"</em>.
              <br />
              2. Add an HTTP Request action to POST the incoming email to this Agent's Webhook:
              <code style={{ background: '#000', padding: '3px 8px', borderRadius: '4px', color: '#38bdf8', marginLeft: '6px', fontFamily: 'var(--font-mono)' }}>
                http://localhost:5000/api/emails/webhook
              </code>
              <br />
              3. The Agent will automatically classify the recruiter's message and fire your WhatsApp notification immediately!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
