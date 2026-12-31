import React, { useState } from 'react';
import { 
  User, 
  GraduationCap, 
  Briefcase, 
  MapPin, 
  Banknote, 
  Save, 
  Phone, 
  Mail, 
  CheckCircle2, 
  RefreshCw,
  Sparkles
} from 'lucide-react';

export default function ProfileSettings({ profile, onSaveProfile, onReScoreAll }) {
  const [formData, setFormData] = useState(profile || {});
  const [saving, setSaving] = useState(false);
  const [rescoring, setRescoring] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [newFrontendSkill, setNewFrontendSkill] = useState('');
  const [newSupportSkill, setNewSupportSkill] = useState('');

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addFrontendSkill = (e) => {
    e.preventDefault();
    if (!newFrontendSkill.trim()) return;
    setFormData(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        frontend: [...(prev.skills?.frontend || []), newFrontendSkill.trim()]
      }
    }));
    setNewFrontendSkill('');
  };

  const removeFrontendSkill = (idx) => {
    setFormData(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        frontend: prev.skills.frontend.filter((_, i) => i !== idx)
      }
    }));
  };

  const addSupportSkill = (e) => {
    e.preventDefault();
    if (!newSupportSkill.trim()) return;
    setFormData(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        customerSupport: [...(prev.skills?.customerSupport || []), newSupportSkill.trim()]
      }
    }));
    setNewSupportSkill('');
  };

  const removeSupportSkill = (idx) => {
    setFormData(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        customerSupport: prev.skills.customerSupport.filter((_, i) => i !== idx)
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSaveProfile(formData);
    setSaving(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleReScore = async () => {
    setRescoring(true);
    await onReScoreAll();
    setRescoring(false);
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Banner */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge badge-match-high">Candidate Profile</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                B.Tech CSE · Frontend + Customer Support
              </span>
            </div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: '700', color: '#ffffff' }}>
              Candidate Resume & AI Targeting Matrix
            </h2>
            <p style={{ fontSize: '0.86rem', color: '#9ca3af', maxWidth: '650px', marginTop: '4px' }}>
              Your AI Job Agent uses this profile to compare with job descriptions, generate fit scores, and write tailored cover letters for Noida, Delhi NCR & Remote roles.
            </p>
          </div>

          <button 
            type="button" 
            className="btn btn-secondary btn-sm"
            onClick={handleReScore}
            disabled={rescoring}
          >
            <RefreshCw size={14} className={rescoring ? 'animate-spin' : ''} />
            <span>{rescoring ? 'Re-scoring Jobs...' : 'Re-score All Jobs'}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Basic Information */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#ffffff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={18} color="var(--accent-indigo)" />
            <span>Personal & Contact Information</span>
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Full Name
              </label>
              <input 
                type="text" 
                className="filter-select"
                style={{ width: '100%' }}
                value={formData.name || ''}
                onChange={e => handleChange('name', e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                WhatsApp Phone (For Instant Alerts)
              </label>
              <input 
                type="text" 
                className="filter-select"
                style={{ width: '100%', borderColor: 'rgba(37, 211, 102, 0.4)' }}
                value={formData.whatsappNumber || ''}
                onChange={e => handleChange('whatsappNumber', e.target.value)}
                placeholder="+91 9876543210"
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Email Address
              </label>
              <input 
                type="email" 
                className="filter-select"
                style={{ width: '100%' }}
                value={formData.email || ''}
                onChange={e => handleChange('email', e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Education / Degree
              </label>
              <input 
                type="text" 
                className="filter-select"
                style={{ width: '100%' }}
                value={formData.education || ''}
                onChange={e => handleChange('education', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
              Professional Experience Summary
            </label>
            <textarea 
              rows={3}
              className="filter-select"
              style={{ width: '100%', resize: 'vertical' }}
              value={formData.experienceSummary || ''}
              onChange={e => handleChange('experienceSummary', e.target.value)}
            />
          </div>
        </div>

        {/* Dual Skills Matrix */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#ffffff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="var(--accent-cyan)" />
            <span>Dual Experience & Skills Inventory</span>
          </h3>

          {/* Frontend Track */}
          <div style={{ marginBottom: '22px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--accent-cyan)', display: 'block', marginBottom: '8px' }}>
              Frontend Development Skills ({formData.skills?.frontend?.length || 0})
            </label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
              {formData.skills?.frontend?.map((skill, i) => (
                <span key={i} className="skill-tag matched" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span>{skill}</span>
                  <button type="button" onClick={() => removeFrontendSkill(i)} style={{ background: 'none', border: 'none', color: '#fb7185', cursor: 'pointer', padding: 0 }}>×</button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="text" 
                className="filter-select"
                style={{ flex: 1 }}
                placeholder="Add frontend skill (e.g. Next.js, Redux, Tailwind)"
                value={newFrontendSkill}
                onChange={e => setNewFrontendSkill(e.target.value)}
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={addFrontendSkill}>
                + Add
              </button>
            </div>
          </div>

          {/* Customer Support Track */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--accent-whatsapp)', display: 'block', marginBottom: '8px' }}>
              Customer Support & Relationship Skills ({formData.skills?.customerSupport?.length || 0})
            </label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
              {formData.skills?.customerSupport?.map((skill, i) => (
                <span key={i} className="skill-tag" style={{ borderColor: 'rgba(37, 211, 102, 0.4)', color: '#86efac', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span>{skill}</span>
                  <button type="button" onClick={() => removeSupportSkill(i)} style={{ background: 'none', border: 'none', color: '#fb7185', cursor: 'pointer', padding: 0 }}>×</button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="text" 
                className="filter-select"
                style={{ flex: 1 }}
                placeholder="Add customer support skill (e.g. Zendesk, Salesforce, Chat Support)"
                value={newSupportSkill}
                onChange={e => setNewSupportSkill(e.target.value)}
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={addSupportSkill}>
                + Add
              </button>
            </div>
          </div>
        </div>

        {/* Location & CTC Preferences */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#ffffff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={18} color="var(--accent-rose)" />
            <span>Target Locations & Compensation</span>
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Preferred Locations (Noida, Delhi NCR, Remote)
              </label>
              <input 
                type="text" 
                className="filter-select"
                style={{ width: '100%' }}
                value={formData.preferredLocations ? formData.preferredLocations.join(', ') : ''}
                onChange={e => handleChange('preferredLocations', e.target.value.split(',').map(s => s.trim()))}
                placeholder="Noida, Delhi NCR, Gurgaon, Remote"
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Expected Salary / CTC
              </label>
              <input 
                type="text" 
                className="filter-select"
                style={{ width: '100%' }}
                value={formData.expectedCTC || ''}
                onChange={e => handleChange('expectedCTC', e.target.value)}
                placeholder="e.g. ₹5.0 - 7.5 LPA"
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Notice Period
              </label>
              <input 
                type="text" 
                className="filter-select"
                style={{ width: '100%' }}
                value={formData.noticePeriod || ''}
                onChange={e => handleChange('noticePeriod', e.target.value)}
                placeholder="Immediate / 15 Days"
              />
            </div>
          </div>
        </div>

        <button 
          id="btn-save-profile"
          type="submit" 
          className="btn btn-primary"
          style={{ padding: '14px', fontSize: '1rem' }}
          disabled={saving}
        >
          <Save size={18} />
          <span>{saving ? 'Saving...' : savedSuccess ? 'Profile Saved Successfully!' : 'Save Profile Changes'}</span>
        </button>
      </form>
    </div>
  );
}
