import React, { useState } from 'react';
import { 
  Zap, 
  Copy, 
  Check, 
  Bookmark, 
  ExternalLink, 
  Sparkles, 
  ShieldCheck, 
  AlertCircle,
  HelpCircle,
  Info
} from 'lucide-react';

export default function AutofillToolkit({ profile = {} }) {
  const [copiedField, setCopiedField] = useState(null);

  const fallbackProfile = {
    name: profile.name || "Md Mehrab Ali",
    email: profile.email || "candidate@example.com",
    phone: profile.phone || "+91 XXXXXXXXXX",
    education: profile.education || "B.Tech in Computer Science and Engineering (CSE)",
    location: "Noida / Delhi NCR",
    noticePeriod: profile.noticePeriod || "Immediate (0 Days)",
    currentCTC: profile.currentCTC || "₹3.5 LPA",
    expectedCTC: profile.expectedCTC || "₹4.5 - 6.0 LPA",
    experienceYears: profile.experienceYears || "1.5 Years",
    linkedinUrl: profile.linkedinUrl || "https://linkedin.com/in/mehrab-ali",
    githubUrl: profile.githubUrl || "https://github.com/mehrab-ali",
    portfolioUrl: "https://mehrab-ali.dev",
    skillsSummary: "React.js, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, REST APIs, Git, Zendesk CRM, Customer Support, SLA Resolution"
  };

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Generate Bookmarklet JavaScript Code
  const bookmarkletCode = `javascript:(function(){
    var data = {
      name: "${fallbackProfile.name}",
      firstName: "${fallbackProfile.name.split(' ')[0]}",
      lastName: "${fallbackProfile.name.split(' ').slice(1).join(' ')}",
      email: "${fallbackProfile.email}",
      phone: "${fallbackProfile.phone}",
      linkedin: "${fallbackProfile.linkedinUrl}",
      github: "${fallbackProfile.githubUrl}",
      location: "${fallbackProfile.location}",
      notice: "${fallbackProfile.noticePeriod}",
      currentCtc: "${fallbackProfile.currentCTC}",
      expectedCtc: "${fallbackProfile.expectedCTC}",
      experience: "${fallbackProfile.experienceYears}"
    };
    var inputs = document.querySelectorAll('input, textarea, select');
    var filledCount = 0;
    inputs.forEach(function(el){
      var n = (el.name || el.id || el.placeholder || el.getAttribute('aria-label') || '').toLowerCase();
      if(n.includes('name') && !n.includes('last') && !n.includes('company')){ el.value = data.name; filledCount++; }
      else if(n.includes('first')){ el.value = data.firstName; filledCount++; }
      else if(n.includes('last')){ el.value = data.lastName; filledCount++; }
      else if(n.includes('mail')){ el.value = data.email; filledCount++; }
      else if(n.includes('phone') || n.includes('mobile') || n.includes('contact')){ el.value = data.phone; filledCount++; }
      else if(n.includes('linkedin')){ el.value = data.linkedin; filledCount++; }
      else if(n.includes('github')){ el.value = data.github; filledCount++; }
      else if(n.includes('city') || n.includes('location')){ el.value = data.location; filledCount++; }
      else if(n.includes('notice')){ el.value = data.notice; filledCount++; }
      else if(n.includes('expected') || n.includes('ctc')){ el.value = data.expectedCtc; filledCount++; }
      else if(n.includes('current')){ el.value = data.currentCtc; filledCount++; }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    alert('⚡ AutoJob AI: ' + filledCount + ' form fields auto-filled for Mehrab Ali!');
  })();`;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Banner */}
      <div className="card" style={{ 
        background: 'linear-gradient(135deg, rgba(30, 27, 75, 0.75) 0%, rgba(15, 23, 42, 0.95) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <span style={{ fontSize: '1.8rem' }}>⚡</span>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>
              1-Click Job Form AutoFill Toolkit & Bookmarklet
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
              Apply to LinkedIn, Naukri, Indeed, and company career pages in under 10 seconds!
            </p>
          </div>
        </div>
      </div>

      {/* Bookmarklet Drag-and-Drop Station */}
      <div className="card" style={{ border: '1px dashed rgba(56, 189, 248, 0.4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <Bookmark size={20} color="var(--accent-cyan)" />
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>
            Browser Bookmarklet (Universal Autofill Button)
          </h3>
        </div>

        <p style={{ fontSize: '0.88rem', color: '#cbd5e1', lineHeight: '1.5', marginBottom: '16px' }}>
          Drag the blue button below into your <strong>Browser Bookmarks Bar</strong> (Ctrl + Shift + B). Then, whenever you are on any job application form (LinkedIn Easy Apply, Naukri, Indeed, or Google Forms), just click this bookmarklet to instantly auto-fill all your details!
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          {/* Draggable bookmarklet link */}
          <a
            href={bookmarkletCode}
            onClick={e => {
              e.preventDefault();
              alert('👉 Tip: Drag this button up to your browser Bookmarks Bar (press Ctrl+Shift+B if bookmarks bar is hidden).');
            }}
            className="btn btn-primary"
            style={{ 
              background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
              padding: '10px 20px',
              fontWeight: '700',
              fontSize: '0.95rem',
              cursor: 'grab',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.4)'
            }}
          >
            <span>🚀 AutoFill Job Forms</span>
          </a>

          <button 
            onClick={() => copyToClipboard(bookmarkletCode, 'bookmarkletCode')}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            {copiedField === 'bookmarkletCode' ? <Check size={16} color="#34d399" /> : <Copy size={16} />}
            <span>{copiedField === 'bookmarkletCode' ? 'Code Copied!' : 'Copy Bookmarklet Code'}</span>
          </button>
        </div>

        <div style={{ 
          marginTop: '16px', 
          padding: '12px', 
          borderRadius: 'var(--radius-md)', 
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid rgba(56, 189, 248, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '0.84rem',
          color: '#bae6fd'
        }}>
          <Info size={16} color="#38bdf8" />
          <span>Works on: <strong>LinkedIn Easy Apply</strong>, <strong>Naukri 1-Click</strong>, <strong>Indeed</strong>, <strong>Greenhouse</strong>, <strong>Lever</strong>, and <strong>Workday</strong> job forms!</span>
        </div>
      </div>

      {/* Instant 1-Click Copy Cards Grid */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Sparkles size={18} color="var(--accent-indigo)" />
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>
            Instant 1-Click Copy Data Cards
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
          {[
            { label: 'Full Legal Name', value: fallbackProfile.name, key: 'name' },
            { label: 'Primary Email', value: fallbackProfile.email, key: 'email' },
            { label: 'Phone & WhatsApp', value: fallbackProfile.phone, key: 'phone' },
            { label: 'Degree & University', value: fallbackProfile.education, key: 'education' },
            { label: 'Preferred Location', value: fallbackProfile.location, key: 'location' },
            { label: 'Notice Period', value: fallbackProfile.noticePeriod, key: 'notice' },
            { label: 'Current CTC', value: fallbackProfile.currentCTC, key: 'cctc' },
            { label: 'Expected CTC', value: fallbackProfile.expectedCTC, key: 'ectc' },
            { label: 'LinkedIn Profile URL', value: fallbackProfile.linkedinUrl, key: 'linkedin' },
            { label: 'GitHub Profile URL', value: fallbackProfile.githubUrl, key: 'github' },
            { label: 'Technical Skills Summary', value: fallbackProfile.skillsSummary, key: 'skills' }
          ].map(item => (
            <div 
              key={item.key} 
              className="card"
              style={{ 
                padding: '14px', 
                background: 'rgba(15, 23, 42, 0.65)', 
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
                border: copiedField === item.key ? '1px solid #34d399' : '1px solid var(--border-color)'
              }}
            >
              <div>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {item.label}
                </span>
                <div style={{ fontSize: '0.92rem', fontWeight: '600', color: '#ffffff', marginTop: '4px', wordBreak: 'break-word' }}>
                  {item.value}
                </div>
              </div>

              <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                <button 
                  onClick={() => copyToClipboard(item.value, item.key)}
                  className={`btn btn-sm ${copiedField === item.key ? 'btn-success' : 'btn-secondary'}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem' }}
                >
                  {copiedField === item.key ? (
                    <>
                      <Check size={13} color="#34d399" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
