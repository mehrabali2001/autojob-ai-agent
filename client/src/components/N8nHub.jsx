import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Download, 
  ExternalLink, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Sparkles,
  Zap,
  ArrowRight,
  ShieldCheck,
  Mail,
  MessageSquare
} from 'lucide-react';

export default function N8nHub() {
  const [isRunning, setIsRunning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testingWebhook, setTestingWebhook] = useState(false);

  const checkStatus = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/n8n/status').then(r => r.json());
      setIsRunning(res.isRunning);
    } catch (err) {
      setIsRunning(false);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  const handleLaunchBrowser = async () => {
    try {
      await fetch('/api/n8n/launch', { method: 'POST' });
    } catch (err) {
      window.open('http://localhost:5678', '_blank');
    }
  };

  const handleDownloadWorkflow = () => {
    window.open('/api/n8n/workflow', '_blank');
  };

  const handleTestWebhook = async () => {
    setTestingWebhook(true);
    try {
      const res = await fetch('/api/n8n/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'scan' })
      }).then(r => r.json());
      setTestResult('✅ n8n Webhook connection successful! Agent trigger executed.');
      setTimeout(() => setTestResult(null), 4000);
    } catch (err) {
      setTestResult('❌ Webhook test failed. Check server logs.');
    } finally {
      setTestingWebhook(false);
    }
  };

  return (
    <div style={{ maxWidth: '980px', margin: '0 auto' }}>
      {/* Banner */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge" style={{ background: 'rgba(234, 88, 12, 0.2)', color: '#fdba74', border: '1px solid rgba(234, 88, 12, 0.4)' }}>
                n8n Workflow Hub
              </span>
              <span style={{ fontSize: '0.85rem', color: isRunning ? '#4ade80' : 'var(--text-muted)' }}>
                Status: {isRunning ? '🟢 n8n is Running on Port 5678' : '⚪ Ready to Start'}
              </span>
            </div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: '700', color: '#ffffff' }}>
              n8n Automation Engine Integration
            </h2>
            <p style={{ fontSize: '0.86rem', color: '#9ca3af', maxWidth: '720px', marginTop: '4px' }}>
              n8n aapke agent ka background scheduler aur automated workflow runner hai. Ye daily schedule par job search run karta hai, <strong>candidate@example.com</strong> ko monitor karta hai, aur <strong>+91 XXXXXXXXXX</strong> par WhatsApp alerts bhejta hai.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button 
              className="btn btn-secondary btn-sm"
              onClick={checkStatus}
              disabled={checking}
            >
              <RefreshCw size={14} className={checking ? 'animate-spin' : ''} />
              <span>{checking ? 'Checking...' : 'Check Status'}</span>
            </button>

            <button 
              className="btn btn-primary btn-sm"
              onClick={handleLaunchBrowser}
            >
              <ExternalLink size={14} />
              <span>Open n8n (5678)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Action Center */}
      <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#ffffff', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Zap size={16} color="var(--accent-amber)" />
          <span>Quick 1-Click n8n Actions</span>
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '14px' }}>
          <button 
            className="btn btn-secondary"
            style={{ justifyContent: 'flex-start', padding: '14px' }}
            onClick={handleDownloadWorkflow}
          >
            <Download size={18} color="var(--accent-cyan)" />
            <div style={{ textAlign: 'left', marginLeft: '8px' }}>
              <div style={{ fontWeight: '600', color: '#ffffff', fontSize: '0.86rem' }}>
                Download Workflow JSON
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                job_agent_n8n_workflow.json
              </div>
            </div>
          </button>

          <button 
            className="btn btn-secondary"
            style={{ justifyContent: 'flex-start', padding: '14px' }}
            onClick={handleLaunchBrowser}
          >
            <ExternalLink size={18} color="#fdba74" />
            <div style={{ textAlign: 'left', marginLeft: '8px' }}>
              <div style={{ fontWeight: '600', color: '#ffffff', fontSize: '0.86rem' }}>
                Launch n8n UI
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                http://localhost:5678
              </div>
            </div>
          </button>

          <button 
            className="btn btn-secondary"
            style={{ justifyContent: 'flex-start', padding: '14px' }}
            onClick={handleTestWebhook}
            disabled={testingWebhook}
          >
            <Play size={18} color="#4ade80" />
            <div style={{ textAlign: 'left', marginLeft: '8px' }}>
              <div style={{ fontWeight: '600', color: '#ffffff', fontSize: '0.86rem' }}>
                Test n8n Webhook Call
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Simulate n8n Trigger
              </div>
            </div>
          </button>
        </div>

        {testResult && (
          <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'rgba(37, 211, 102, 0.12)', color: '#4ade80', fontSize: '0.85rem' }}>
            {testResult}
          </div>
        )}
      </div>

      {/* Step-by-Step Setup Guide */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#ffffff', marginBottom: '6px' }}>
          📖 n8n Connect Karne Ka Aasan Step-by-Step Guide
        </h3>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
          Bas ye 4 steps follow karein, n8n aapke agent ke saath poori tarah jud jayega:
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Step 1 */}
          <div style={{ display: 'flex', gap: '14px', background: 'rgba(0,0,0,0.25)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', flexShrink: 0 }}>
              1
            </div>
            <div>
              <h4 style={{ fontSize: '0.94rem', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                n8n Start Karein
              </h4>
              <p style={{ fontSize: '0.84rem', color: '#d1d5db', lineHeight: 1.5 }}>
                Aapke project folder mein <strong>`start-n8n.bat`</strong> file di gayi hai:
                <br />
                • Apne computer par <strong>`start-n8n.bat`</strong> par double-click karein, ya terminal mein <strong>`npm run n8n`</strong> type karein.
                <br />
                • n8n <strong>http://localhost:5678</strong> par start ho jayega.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div style={{ display: 'flex', gap: '14px', background: 'rgba(0,0,0,0.25)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', flexShrink: 0 }}>
              2
            </div>
            <div>
              <h4 style={{ fontSize: '0.94rem', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                Workflow Import Karein (1-Click)
              </h4>
              <p style={{ fontSize: '0.84rem', color: '#d1d5db', lineHeight: 1.5 }}>
                • n8n dashboard par top right mein <strong>`...` (Menu)</strong> par click karein.
                <br />
                • <strong>"Import from file"</strong> chunein aur <strong>`n8n/job_agent_n8n_workflow.json`</strong> ko select karein.
                <br />
                • Saare nodes (Schedule, Gmail, AI Matcher, WhatsApp, Google Sheets) screen par aa jayenge!
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div style={{ display: 'flex', gap: '14px', background: 'rgba(0,0,0,0.25)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', flexShrink: 0 }}>
              3
            </div>
            <div>
              <h4 style={{ fontSize: '0.94rem', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                Gmail & WhatsApp Connect Karein
              </h4>
              <p style={{ fontSize: '0.84rem', color: '#d1d5db', lineHeight: 1.5 }}>
                • <strong>Gmail Node</strong> par click karke apna email <strong>`candidate@example.com`</strong> sign-in karein (taaki recruiter emails detect ho sakein).
                <br />
                • <strong>WhatsApp Node</strong> par aapka phone <strong>`+91 XXXXXXXXXX`</strong> pehle se set hai!
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div style={{ display: 'flex', gap: '14px', background: 'rgba(0,0,0,0.25)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', flexShrink: 0 }}>
              4
            </div>
            <div>
              <h4 style={{ fontSize: '0.94rem', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                Workflow Active Kar Dein
              </h4>
              <p style={{ fontSize: '0.84rem', color: '#d1d5db', lineHeight: 1.5 }}>
                • n8n ke top right par <strong>Active</strong> toggle ko ON karein.
                <br />
                • Ab aapka workflow 24/7 background mein automatic chalega aur har nayi job aur recruiter response par WhatsApp alert bhejega!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
