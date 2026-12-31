import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  CheckCheck, 
  Smartphone, 
  Settings, 
  ShieldCheck, 
  Bell, 
  PhoneCall, 
  Sparkles,
  ExternalLink,
  MessageSquare,
  Share2
} from 'lucide-react';

export default function WhatsAppHub({ notifications, onSendTestNotification, settings, onUpdateSettings, profile }) {
  const [activeSubTab, setActiveSubTab] = useState('phone'); // 'phone' | 'config'
  const [customCompany, setCustomCompany] = useState('Paytm');
  const [customRole, setCustomRole] = useState('Frontend Developer');
  const [customLocation, setCustomLocation] = useState('Noida');
  const [customType, setCustomType] = useState('APPLICATION_SUBMITTED');
  const [sending, setSending] = useState(false);

  const [provider, setProvider] = useState(settings?.whatsapp?.provider || 'simulator');
  const [targetPhone, setTargetPhone] = useState(settings?.whatsapp?.targetPhone || profile?.whatsappNumber || '+91 XXXXXXXXXX');
  const [callmebotApiKey, setCallmebotApiKey] = useState(settings?.whatsapp?.callmebot?.apiKey || '');
  const [metaPhoneId, setMetaPhoneId] = useState(settings?.whatsapp?.metaCloudApi?.phoneNumberId || '');
  const [metaToken, setMetaToken] = useState(settings?.whatsapp?.metaCloudApi?.accessToken || '');
  const [twilioSid, setTwilioSid] = useState(settings?.whatsapp?.twilio?.accountSid || '');
  const [twilioAuth, setTwilioAuth] = useState(settings?.whatsapp?.twilio?.authToken || '');
  const [webhookUrl, setWebhookUrl] = useState(settings?.whatsapp?.webhookUrl || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [notifications]);

  const handleSendTest = async (e) => {
    e?.preventDefault();
    setSending(true);
    await onSendTestNotification({
      type: customType,
      company: customCompany,
      role: customRole,
      location: customLocation
    });
    setSending(false);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const updated = {
      ...settings,
      whatsapp: {
        ...settings.whatsapp,
        provider,
        targetPhone,
        callmebot: {
          apiKey: callmebotApiKey,
          phone: targetPhone.replace(/[^0-9]/g, '')
        },
        metaCloudApi: {
          ...settings.whatsapp?.metaCloudApi,
          phoneNumberId: metaPhoneId,
          accessToken: metaToken
        },
        twilio: {
          ...settings.whatsapp?.twilio,
          accountSid: twilioSid,
          authToken: twilioAuth
        },
        webhookUrl
      }
    };
    onUpdateSettings(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div>
      {/* Top Banner */}
      <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge" style={{ background: 'rgba(37, 211, 102, 0.2)', color: '#4ade80', border: '1px solid rgba(37, 211, 102, 0.4)' }}>
                WhatsApp Direct Sync
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Target Number: <strong style={{ color: '#ffffff' }}>+91 XXXXXXXXXX (Mehrab Ali)</strong>
              </span>
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '700', color: '#ffffff' }}>
              Real-Time WhatsApp Notification Center
            </h2>
            <p style={{ fontSize: '0.86rem', color: '#9ca3af', maxWidth: '650px', marginTop: '4px' }}>
              Whenever your agent applies to a job, or a recruiter sends an interview/assessment response to <strong>candidate@example.com</strong>, an instant alert is triggered directly to your phone.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              className={`btn btn-sm ${activeSubTab === 'phone' ? 'btn-whatsapp' : 'btn-secondary'}`}
              onClick={() => setActiveSubTab('phone')}
            >
              <Smartphone size={15} />
              <span>Live Phone Simulator</span>
            </button>
            <button 
              className={`btn btn-sm ${activeSubTab === 'config' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSubTab('config')}
            >
              <Settings size={15} />
              <span>Connect Real Phone</span>
            </button>
          </div>
        </div>
      </div>

      {activeSubTab === 'phone' ? (
        <div className="whatsapp-layout">
          {/* Left: Quick Notification Trigger Box & Log Details */}
          <div>
            <div className="glass-panel" style={{ padding: '22px', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#ffffff', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bell size={18} color="var(--accent-whatsapp)" />
                <span>Simulate & Dispatch WhatsApp Alerts</span>
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                <button 
                  className="btn btn-secondary"
                  style={{ justifyContent: 'flex-start', padding: '12px' }}
                  onClick={() => onSendTestNotification({
                    type: 'APPLICATION_SUBMITTED',
                    company: 'Swiggy',
                    role: 'Customer Support Executive',
                    location: 'Noida'
                  })}
                >
                  <div>
                    <div style={{ fontWeight: '600', color: '#ffffff', fontSize: '0.85rem' }}>✅ Application Submitted</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Swiggy · Customer Support</div>
                  </div>
                </button>

                <button 
                  className="btn btn-secondary"
                  style={{ justifyContent: 'flex-start', padding: '12px' }}
                  onClick={() => onSendTestNotification({
                    type: 'RECRUITER_RESPONSE',
                    company: 'Paytm',
                    role: 'Frontend Developer',
                    update: 'Interview invitation received!',
                    action: 'Check email candidate@example.com for Google Meet link.'
                  })}
                >
                  <div>
                    <div style={{ fontWeight: '600', color: '#fde047', fontSize: '0.85rem' }}>📩 Interview Invitation</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Paytm · Frontend Dev</div>
                  </div>
                </button>
              </div>

              <form onSubmit={handleSendTest} style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(0,0,0,0.25)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                      Alert Scenario
                    </label>
                    <select 
                      className="filter-select"
                      style={{ width: '100%' }}
                      value={customType}
                      onChange={e => setCustomType(e.target.value)}
                    >
                      <option value="APPLICATION_SUBMITTED">✅ Application Submitted</option>
                      <option value="RECRUITER_RESPONSE">📩 Recruiter Response Received</option>
                      <option value="SHORTLIST_ALERT">⭐ Daily Shortlist Alert</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                      Company Name
                    </label>
                    <input 
                      type="text" 
                      className="filter-select"
                      style={{ width: '100%' }}
                      value={customCompany}
                      onChange={e => setCustomCompany(e.target.value)}
                      placeholder="e.g. Zomato"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                      Role Title
                    </label>
                    <input 
                      type="text" 
                      className="filter-select"
                      style={{ width: '100%' }}
                      value={customRole}
                      onChange={e => setCustomRole(e.target.value)}
                      placeholder="e.g. React Developer"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                      Location
                    </label>
                    <input 
                      type="text" 
                      className="filter-select"
                      style={{ width: '100%' }}
                      value={customLocation}
                      onChange={e => setCustomLocation(e.target.value)}
                      placeholder="e.g. Noida / Delhi NCR"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="btn btn-whatsapp"
                  disabled={sending}
                  style={{ marginTop: '6px' }}
                >
                  <Send size={15} />
                  <span>{sending ? 'Dispatching...' : 'Dispatch WhatsApp Alert'}</span>
                </button>
              </form>
            </div>

            {/* Notification Dispatch History Table */}
            <div className="glass-panel" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#ffffff', marginBottom: '12px' }}>
                Dispatched WhatsApp Logs ({notifications.length})
              </h3>
              <div style={{ maxHeight: '240px', overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem', textAlign: 'center', padding: '20px' }}>
                    No notifications sent yet. Click 'Approve & Apply' on any job or dispatch a test message!
                  </div>
                ) : (
                  notifications.map((n, i) => (
                    <div key={n.id || i} style={{ 
                      padding: '12px', 
                      borderBottom: '1px solid var(--border-subtle)', 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.84rem' 
                    }}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#ffffff' }}>
                          {n.type === 'APPLICATION_SUBMITTED' ? '✅ Application Submitted' : '📩 Recruiter Response'} · {n.company}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          To: {n.recipient || '+91 XXXXXXXXXX'} · {n.formattedDate || 'Today'} at {n.formattedTime || 'Now'}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <a 
                          href={n.waMeUrl || `https://wa.me/91XXXXXXXXXX?text=${encodeURIComponent(n.textBody || '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-whatsapp btn-sm"
                          title="Open pre-filled chat in WhatsApp Web / App"
                        >
                          <Share2 size={12} />
                          <span>Open in WhatsApp</span>
                        </a>

                        <span className="badge badge-match-high" style={{ fontSize: '0.7rem' }}>
                          {n.status || 'Delivered'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Authentic WhatsApp Phone Mockup */}
          <div className="phone-mockup">
            <div className="phone-notch">
              <div className="notch-camera"></div>
            </div>

            {/* Phone WhatsApp Header */}
            <div className="phone-header">
              <div className="wa-profile">
                <div className="wa-avatar">🤖</div>
                <div>
                  <div className="wa-name">
                    <span>AI Job Agent</span>
                    <ShieldCheck size={14} color="#34d399" />
                  </div>
                  <div className="wa-status">Online · For Mehrab Ali (+91 XXXXXXXXXX)</div>
                </div>
              </div>
              <PhoneCall size={18} color="#8696a0" style={{ cursor: 'pointer' }} />
            </div>

            {/* Phone WhatsApp Message Feed */}
            <div className="phone-chat-body">
              <div style={{ alignSelf: 'center', background: '#182229', color: '#8696a0', fontSize: '0.68rem', padding: '4px 10px', borderRadius: '8px', margin: '4px 0' }}>
                MESSAGES ARE END-TO-END ENCRYPTED
              </div>

              {notifications.map((notif, index) => (
                <div key={notif.id || index} className="chat-bubble">
                  {notif.textBody}
                  <div className="bubble-time">
                    <span>{notif.formattedTime || '14:48'}</span>
                    <CheckCheck size={14} color="#53bdeb" />
                  </div>
                </div>
              ))}

              <div ref={chatEndRef} />
            </div>

            {/* Phone Footer */}
            <div className="phone-footer">
              <input 
                type="text" 
                placeholder="Type a response to agent..." 
                disabled 
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              />
              <button 
                className="btn btn-whatsapp" 
                style={{ borderRadius: '50%', width: '36px', height: '36px', padding: 0 }}
                onClick={handleSendTest}
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Configuration Subtab */
        <div className="glass-panel" style={{ padding: '28px', maxWidth: '820px', margin: '0 auto' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#ffffff', marginBottom: '8px' }}>
            Connect Your Real Phone: +91 XXXXXXXXXX
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
            Choose how you want notifications delivered directly to your phone. You can use <strong>CallMeBot (100% Free & instant)</strong>, <strong>Meta WhatsApp Cloud API</strong>, or <strong>Twilio</strong>.
          </p>

          <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ fontSize: '0.84rem', fontWeight: '600', color: '#ffffff', display: 'block', marginBottom: '8px' }}>
                Your WhatsApp Phone Number
              </label>
              <input 
                type="text" 
                className="filter-select"
                style={{ width: '100%', padding: '12px' }}
                value={targetPhone}
                onChange={e => setTargetPhone(e.target.value)}
                placeholder="+91 XXXXXXXXXX"
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.84rem', fontWeight: '600', color: '#ffffff', display: 'block', marginBottom: '8px' }}>
                WhatsApp Delivery Provider
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                {[
                  { id: 'callmebot', label: 'CallMeBot (Free to Phone)', desc: 'Instant WhatsApp to XXXXXXXXXX' },
                  { id: 'simulator', label: 'In-App Live Simulator', desc: 'Instant visual feed on screen' },
                  { id: 'meta', label: 'Meta Cloud API', desc: 'Official WhatsApp Business' },
                  { id: 'twilio', label: 'Twilio WhatsApp', desc: 'Twilio Sandbox or number' }
                ].map(p => (
                  <div 
                    key={p.id}
                    onClick={() => setProvider(p.id)}
                    style={{ 
                      padding: '14px', 
                      borderRadius: 'var(--radius-md)', 
                      border: `1px solid ${provider === p.id ? 'var(--accent-whatsapp)' : 'var(--border-subtle)'}`,
                      background: provider === p.id ? 'rgba(37, 211, 102, 0.1)' : 'rgba(0,0,0,0.2)',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontWeight: '600', color: provider === p.id ? '#4ade80' : '#ffffff', fontSize: '0.88rem' }}>
                      {p.label}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {p.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {provider === 'callmebot' && (
              <div style={{ background: 'rgba(37, 211, 102, 0.08)', border: '1px solid rgba(37, 211, 102, 0.3)', padding: '18px', borderRadius: 'var(--radius-md)' }}>
                <h4 style={{ fontSize: '0.92rem', color: '#4ade80', fontWeight: '600', marginBottom: '8px' }}>
                  1-Step Setup for Free Real WhatsApp to XXXXXXXXXX
                </h4>
                <ol style={{ fontSize: '0.84rem', color: '#d1d5db', paddingLeft: '20px', lineHeight: 1.6, marginBottom: '14px' }}>
                  <li>Apne WhatsApp phone (XXXXXXXXXX) se is number par message bhejein: <strong style={{ color: '#ffffff' }}>+34 644 44 49 64</strong></li>
                  <li>Message text type karein: <code style={{ background: '#000', padding: '2px 6px', color: '#4ade80' }}>I allow callmebot to send me messages</code></li>
                  <li>CallMeBot aapko turant ek <strong>API Key</strong> (e.g. 123456) reply karega. Use neeche paste karein:</li>
                </ol>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>CallMeBot API Key</label>
                  <input 
                    type="text" 
                    className="filter-select" 
                    style={{ width: '100%' }} 
                    value={callmebotApiKey} 
                    onChange={e => setCallmebotApiKey(e.target.value)} 
                    placeholder="Enter apikey received from CallMeBot..." 
                  />
                </div>
              </div>
            )}

            {provider === 'meta' && (
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h4 style={{ fontSize: '0.9rem', color: '#a5b4fc', fontWeight: '600' }}>Meta WhatsApp Business Cloud API</h4>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Phone Number ID</label>
                  <input type="text" className="filter-select" style={{ width: '100%' }} value={metaPhoneId} onChange={e => setMetaPhoneId(e.target.value)} placeholder="e.g. 109283746501928" />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Permanent System User Access Token</label>
                  <input type="password" className="filter-select" style={{ width: '100%' }} value={metaToken} onChange={e => setMetaToken(e.target.value)} placeholder="EAAB..." />
                </div>
              </div>
            )}

            {provider === 'twilio' && (
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h4 style={{ fontSize: '0.9rem', color: '#a5b4fc', fontWeight: '600' }}>Twilio WhatsApp Settings</h4>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Account SID</label>
                  <input type="text" className="filter-select" style={{ width: '100%' }} value={twilioSid} onChange={e => setTwilioSid(e.target.value)} placeholder="AC..." />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Auth Token</label>
                  <input type="password" className="filter-select" style={{ width: '100%' }} value={twilioAuth} onChange={e => setTwilioAuth(e.target.value)} placeholder="Auth token..." />
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-whatsapp" style={{ padding: '12px' }}>
              <span>{savedSuccess ? 'Settings Saved Successfully!' : 'Save WhatsApp Configuration'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
