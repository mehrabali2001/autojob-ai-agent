const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

const { readJSON, writeJSON } = require('./services/storage');
const { initScheduler, executeScan, getAgentStatus } = require('./services/scheduler');
const { sendWhatsAppMessage } = require('./services/whatsappService');
const { processIncomingRecruiterEmail } = require('./services/emailTracker');
const { generateGoogleSheetsRows, convertToCSV, syncWithGoogleSheetWebhook } = require('./services/sheetsSync');
const { evaluateJob } = require('./services/aiMatcher');
const { launchPortalSearch } = require('./services/browserLauncher');
const { INTERVIEW_QUESTION_BANK, evaluateInterviewAnswer } = require('./services/mockInterview');
const { 
  sendColdEmail, 
  getColdEmailLogs, 
  buildGmailWebUrl, 
  getEmailDispatcherConfig, 
  updateEmailDispatcherConfig, 
  sendTestEmail 
} = require('./services/emailSender');
const { fetchLiveExternalJobs } = require('./services/liveJobService');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- AGENT & SCHEDULER ROUTES ---
app.get('/api/agent/status', (req, res) => {
  res.json(getAgentStatus());
});

app.post('/api/agent/scan', async (req, res) => {
  const result = await executeScan('Manual Dashboard Trigger');
  res.json(result);
});

// --- JOBS ROUTES ---
app.get('/api/jobs', (req, res) => {
  const jobs = readJSON('jobs.json', []);
  const { status, portal, search, minScore } = req.query;

  let filtered = [...jobs];

  if (status && status !== 'all') {
    filtered = filtered.filter(j => j.status === status);
  }

  if (portal && portal !== 'all') {
    filtered = filtered.filter(j => j.portal.toLowerCase() === portal.toLowerCase());
  }

  if (minScore) {
    filtered = filtered.filter(j => (j.matchScore || 0) >= parseInt(minScore));
  }

  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(j => 
      j.title.toLowerCase().includes(s) || 
      j.company.toLowerCase().includes(s) || 
      j.location.toLowerCase().includes(s)
    );
  }

  res.json({
    total: filtered.length,
    jobs: filtered
  });
});

// User Approves & Applies to Job
app.post('/api/jobs/:id/apply', async (req, res) => {
  const { id } = req.params;
  const jobs = readJSON('jobs.json', []);
  const index = jobs.findIndex(j => j.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const job = jobs[index];
  job.status = 'applied';
  job.appliedAt = new Date().toISOString();
  if (req.body.notes) job.notes = req.body.notes;

  jobs[index] = job;
  writeJSON('jobs.json', jobs);

  // Trigger WhatsApp notification for submission
  const notification = await sendWhatsAppMessage({
    type: 'APPLICATION_SUBMITTED',
    company: job.company,
    role: job.title,
    location: job.location,
    status: 'Applied'
  });

  // Log to agent logs
  const logs = readJSON('agent_logs.json', []);
  logs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    message: `[Application Submitted] User approved application for ${job.company} (${job.title}). WhatsApp alert sent!`,
    type: 'success'
  });
  writeJSON('agent_logs.json', logs);

  // Sync to Google Sheets if configured
  syncWithGoogleSheetWebhook(jobs).catch(() => {});

  res.json({
    success: true,
    job,
    notification
  });
});

// Update Job Status manually
app.patch('/api/jobs/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;
  const jobs = readJSON('jobs.json', []);
  const index = jobs.findIndex(j => j.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Job not found' });
  }

  if (status) jobs[index].status = status;
  if (notes !== undefined) jobs[index].notes = notes;

  writeJSON('jobs.json', jobs);
  res.json({ success: true, job: jobs[index] });
});

// Re-evaluate job with updated profile
app.post('/api/jobs/:id/re-evaluate', async (req, res) => {
  const { id } = req.params;
  const jobs = readJSON('jobs.json', []);
  const profile = readJSON('profile.json', {});
  const settings = readJSON('settings.json', {});
  const index = jobs.findIndex(j => j.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const matchData = await evaluateJob(jobs[index], profile, settings);
  jobs[index].matchScore = matchData.score;
  jobs[index].matchedSkills = matchData.matchedSkills;
  jobs[index].missingSkills = matchData.missingSkills;
  jobs[index].matchReasons = matchData.reasons;
  jobs[index].customCoverLetter = matchData.customCoverLetter;
  jobs[index].quickColdPitch = matchData.quickColdPitch;

  writeJSON('jobs.json', jobs);
  res.json({ success: true, job: jobs[index] });
});

// Recruiter contact directory for direct cold email dispatch across India
const COMPANY_RECRUITER_EMAILS = {
  'PolicyBazaar': 'careers@policybazaar.com',
  'Zepto': 'recruiter@zepto.in',
  'Tech Mahindra': 'careers@techmahindra.com',
  'Concentrix': 'talent.acquisition@concentrix.com',
  'Urban Company': 'careers@urbancompany.com',
  'Teleperformance': 'recruitment.india@teleperformance.com',
  'Info Edge (Naukri.com)': 'talent@infoedge.in',
  'KredX': 'hiring@kredx.com',
  'HCLTech': 'freshers.hiring@hcltech.com',
  'Zomato': 'careers@zomato.com',
  'Swiggy': 'talent@swiggy.in',
  'Paytm (One97 Communications)': 'careers@paytm.com',
  'Flipkart': 'careers@flipkart.com',
  'Razorpay': 'talent@razorpay.com',
  'CRED': 'careers@cred.club',
  'Microsoft India': 'india-hiring@microsoft.com',
  'Cognizant': 'talentacquisition.india@cognizant.com',
  'Wipro': 'careers.india@wipro.com',
  'Jio (Reliance Jio)': 'careers@ril.com',
  'Tata Consultancy Services (TCS)': 'careers.freshers@tcs.com',
  'BrowserStack': 'careers@browserstack.com',
  'Delhivery': 'hiring@delhivery.com'
};

/**
 * Autonomous Bulk Application & Cold Email Dispatch Engine
 * Autonomously applies to jobs, dispatches personalized cold application emails to HR,
 * sends WhatsApp notification alerts, and syncs databases.
 */
async function executeAutonomousApplyAll({ jobIds = null, source = 'AI Agent' } = {}) {
  const jobs = readJSON('jobs.json', []);
  const profile = readJSON('profile.json', {});
  const appliedJobs = [];
  const emailsDispatched = [];

  // Determine target jobs:
  // If specific IDs given, use them.
  // Otherwise, target all unapplied jobs (shortlisted, discovered), or any active jobs not in interview/offer.
  let targetIds = jobIds;
  if (!targetIds || targetIds.length === 0) {
    const unapplied = jobs.filter(j => j.status === 'shortlisted' || j.status === 'discovered').map(j => j.id);
    if (unapplied.length > 0) {
      targetIds = unapplied;
    } else {
      // If none currently shortlisted or discovered, target eligible jobs not currently in interview or offer
      targetIds = jobs.filter(j => j.status !== 'interview' && j.status !== 'offer').map(j => j.id);
    }
  }

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    if (targetIds.includes(job.id)) {
      job.status = 'applied';
      job.appliedAt = new Date().toISOString();

      const recruiterEmail = COMPANY_RECRUITER_EMAILS[job.company] || 
        `careers@${job.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;

      // 1. Automatically dispatch cold email to recruiter
      const candidatePitch = job.customCoverLetter || job.quickColdPitch || 
        `Dear Hiring Team at ${job.company},\n\nI am writing to express my strong interest in the ${job.title} role. As a B.Tech CSE professional with hands-on skills in ${job.skillsRequired?.slice(0, 4).join(', ') || 'software development and client support'}, I am eager to contribute immediately.\n\nWarm regards,\n${profile.name || 'Md Mehrab Ali'}\nPhone: ${profile.phone || '+91 XXXXXXXXXX'}\nEmail: ${profile.email || 'candidate@example.com'}`;

      const emailResult = await sendColdEmail({
        to: recruiterEmail,
        company: job.company,
        role: job.title,
        subject: `Job Application: ${job.title} - ${profile.name || 'Md Mehrab Ali'} (B.Tech CSE)`,
        body: candidatePitch,
        senderName: profile.name || 'Md Mehrab Ali'
      });

      // 2. Dispatch WhatsApp notification alert
      await sendWhatsAppMessage({
        type: 'APPLICATION_SUBMITTED',
        company: job.company,
        role: job.title,
        location: job.location,
        status: 'Applied'
      });

      appliedJobs.push({
        ...job,
        recruiterEmail,
        gmailComposeUrl: emailResult.gmailComposeUrl
      });
      emailsDispatched.push(emailResult.email);
    }
  }

  writeJSON('jobs.json', jobs);

  // Agent log
  const agentLogs = readJSON('agent_logs.json', []);
  agentLogs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    message: `[Autonomous Apply All] Applied to ${appliedJobs.length} companies & dispatched tailored cold emails to recruiters (${source})`,
    type: 'success'
  });
  writeJSON('agent_logs.json', agentLogs);

  // Google Sheets sync
  syncWithGoogleSheetWebhook(jobs).catch(() => {});

  return {
    success: true,
    count: appliedJobs.length,
    appliedJobs,
    emailsDispatched
  };
}

/**
 * Single Company Apply & Recruiter Cold Email Dispatch
 * Triggered when user asks: "Flipkart ko mail kardo", "Razorpay ko email bhejo", "company mail kardo"
 */
async function executeSingleCompanyApplyAndEmail({ job, source = 'AI Voice Command' }) {
  const jobs = readJSON('jobs.json', []);
  const profile = readJSON('profile.json', {});
  const idx = jobs.findIndex(j => j.id === job.id || j.company.toLowerCase() === job.company.toLowerCase());

  let targetJob = { ...job };
  if (idx !== -1) {
    jobs[idx].status = 'applied';
    jobs[idx].appliedAt = new Date().toISOString();
    targetJob = jobs[idx];
    writeJSON('jobs.json', jobs);
  }

  const recruiterEmail = COMPANY_RECRUITER_EMAILS[targetJob.company] || 
    `careers@${targetJob.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;

  const candidatePitch = targetJob.customCoverLetter || targetJob.quickColdPitch || 
    `Dear Hiring Team at ${targetJob.company},\n\nI am writing to express my strong interest in the ${targetJob.title} position. As a B.Tech Computer Science graduate with hands-on skills in React.js, modern JavaScript, responsive web UI development, and REST APIs, I am excited to contribute immediately to your engineering team.\n\nWarm regards,\n${profile.name || 'Md Mehrab Ali'}\nPhone: ${profile.phone || '+91 XXXXXXXXXX'}\nEmail: ${profile.email || 'candidate@example.com'}`;

  // 1. Send cold email to recruiter inbox
  const emailResult = await sendColdEmail({
    to: recruiterEmail,
    company: targetJob.company,
    role: targetJob.title,
    subject: `Job Application: ${targetJob.title} - ${profile.name || 'Md Mehrab Ali'} (B.Tech CSE)`,
    body: candidatePitch,
    senderName: profile.name || 'Md Mehrab Ali'
  });

  // 2. Dispatch WhatsApp confirmation alert
  await sendWhatsAppMessage({
    type: 'APPLICATION_SUBMITTED',
    company: targetJob.company,
    role: targetJob.title,
    location: targetJob.location,
    status: 'Applied'
  });

  // 3. Log event in agent logs
  const agentLogs = readJSON('agent_logs.json', []);
  agentLogs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    message: `[Single Company Apply & Email] Applied to ${targetJob.company} (${targetJob.title}) & dispatched cold email to ${recruiterEmail} via ${source}`,
    type: 'success'
  });
  writeJSON('agent_logs.json', agentLogs);

  // 4. Sync with Google Sheets
  syncWithGoogleSheetWebhook(jobs).catch(() => {});

  return {
    success: true,
    job: targetJob,
    recruiterEmail,
    emailResult,
    gmailComposeUrl: emailResult.gmailComposeUrl,
    isRealSmtpSent: emailResult.isRealSmtpSent,
    needsAppPassword: emailResult.needsAppPassword,
    deliveryStatus: emailResult.deliveryStatus
  };
}

/**
 * Robust Company Name & Context Extractor from Speech / Prompt
 */
function extractTargetCompany(pLower, jobs) {
  // Direct name matching against all active companies in database
  for (const job of jobs) {
    const rawComp = job.company.toLowerCase();
    const cleanComp = rawComp.replace(/\(.*?\)/g, '').trim(); // e.g. "Jio (Reliance Jio)" -> "jio"
    if (pLower.includes(cleanComp) || pLower.includes(rawComp)) {
      return job;
    }
  }

  // Common aliases and tech firms in both English and Devanagari Hindi
  const companyKeywords = [
    { key: 'flipkart', match: 'flipkart' },
    { key: 'फ्लिपकार्ट', match: 'flipkart' },
    { key: 'फ्लिप कार्ट', match: 'flipkart' },
    { key: 'razorpay', match: 'razorpay' },
    { key: 'रेजरपे', match: 'razorpay' },
    { key: 'रेज़रपे', match: 'razorpay' },
    { key: 'रेजर पे', match: 'razorpay' },
    { key: 'browserstack', match: 'browserstack' },
    { key: 'ब्राउजरस्टैक', match: 'browserstack' },
    { key: 'ब्राउज़रस्टैक', match: 'browserstack' },
    { key: 'policybazaar', match: 'policybazaar' },
    { key: 'पॉलिसीबाजार', match: 'policybazaar' },
    { key: 'पालिसीबाजार', match: 'policybazaar' },
    { key: 'zomato', match: 'zomato' },
    { key: 'जोमैटो', match: 'zomato' },
    { key: 'जोमेटो', match: 'zomato' },
    { key: 'swiggy', match: 'swiggy' },
    { key: 'स्विगी', match: 'swiggy' },
    { key: 'paytm', match: 'paytm' },
    { key: 'पेटीएम', match: 'paytm' },
    { key: 'jio', match: 'jio' },
    { key: 'जिओ', match: 'jio' },
    { key: 'जियो', match: 'jio' },
    { key: 'रिलायंस', match: 'jio' },
    { key: 'tech mahindra', match: 'tech mahindra' },
    { key: 'टेक महिंद्रा', match: 'tech mahindra' },
    { key: 'महिंद्रा', match: 'tech mahindra' },
    { key: 'mahindra', match: 'tech mahindra' },
    { key: 'microsoft', match: 'microsoft' },
    { key: 'माइक्रोसॉफ्ट', match: 'microsoft' },
    { key: 'cognizant', match: 'cognizant' },
    { key: 'कॉग्निजेंट', match: 'cognizant' },
    { key: 'wipro', match: 'wipro' },
    { key: 'विप्रो', match: 'wipro' },
    { key: 'tcs', match: 'tata' },
    { key: 'टीसीएस', match: 'tata' },
    { key: 'tata', match: 'tata' },
    { key: 'टाटा', match: 'tata' },
    { key: 'delhivery', match: 'delhivery' },
    { key: 'डेलीवरी', match: 'delhivery' },
    { key: 'डिलिवरी', match: 'delhivery' },
    { key: 'zepto', match: 'zepto' },
    { key: 'जेप्टो', match: 'zepto' },
    { key: 'urban company', match: 'urban' },
    { key: 'अर्बन कंपनी', match: 'urban' },
    { key: 'concentrix', match: 'concentrix' },
    { key: 'कंसेंट्रिक्स', match: 'concentrix' }
  ];

  for (const item of companyKeywords) {
    if (pLower.includes(item.key)) {
      const found = jobs.find(j => j.company.toLowerCase().includes(item.match));
      if (found) return found;
    }
  }

  // If user says "company mail kardo", "is company ko mail kardo", "कंपनी को मेल कर दो", "इस कंपनी को मेल कर दो"
  if (/(is\s*company|iss\s*company|us\s*company|company\s*(ko)?\s*(mail|email)|xyz|कंपनी|कम्पनी|इस\s*कंपनी|उस\s*कंपनी|कम्पनी\s*को\s*मेल)/i.test(pLower)) {
    // Return top matching frontend job
    const topFrontend = jobs.find(j => 
      (j.title.toLowerCase().includes('frontend') || j.title.toLowerCase().includes('ui') || j.title.toLowerCase().includes('react'))
    );
    return topFrontend || jobs[0];
  }

  return null;
}


// Bulk Approve & Apply endpoint (with auto cold-email dispatch)
app.post('/api/jobs/bulk-apply', async (req, res) => {
  const { jobIds } = req.body;
  if (!Array.isArray(jobIds) || jobIds.length === 0) {
    return res.status(400).json({ error: 'No job IDs provided' });
  }

  const result = await executeAutonomousApplyAll({ jobIds, source: 'Bulk Apply Dashboard' });
  res.json(result);
});

// Autonomous Apply-All endpoint (Applies to all eligible & dispatches cold emails)
app.post('/api/jobs/apply-all', async (req, res) => {
  const result = await executeAutonomousApplyAll({ source: 'Auto-Apply API' });
  res.json(result);
});

// Live Remote & Portal Job Fetcher
app.post('/api/jobs/live-fetch', async (req, res) => {
  const { query } = req.body;
  const result = await fetchLiveExternalJobs(query || 'frontend');
  res.json(result);
});

// Add Custom / Referral Job
app.post('/api/jobs/add', async (req, res) => {
  const { title, company, location, portal, salary, experience, isRemote, description, skillsRequired, applyUrl, status } = req.body;
  if (!title || !company) {
    return res.status(400).json({ error: 'Title and company are required' });
  }

  const profile = readJSON('profile.json', {});
  const settings = readJSON('settings.json', {});
  const jobs = readJSON('jobs.json', []);

  const newJob = {
    id: `custom-${Date.now()}`,
    title,
    company,
    location: location || 'Noida / Delhi NCR',
    portal: portal || 'Direct Referral',
    salary: salary || 'Competitive',
    experience: experience || '0-2 Years',
    isRemote: !!isRemote,
    description: description || `Opportunity at ${company} for ${title}`,
    skillsRequired: Array.isArray(skillsRequired) ? skillsRequired : (skillsRequired ? skillsRequired.split(',').map(s => s.trim()) : ['React.js', 'JavaScript']),
    applyUrl: applyUrl || 'https://www.linkedin.com',
    status: status || 'discovered',
    addedManually: true,
    addedAt: new Date().toISOString()
  };

  const evaluation = await evaluateJob(newJob, profile, settings);
  newJob.matchScore = evaluation.score;
  newJob.matchedSkills = evaluation.matchedSkills;
  newJob.missingSkills = evaluation.missingSkills;
  newJob.matchReasons = evaluation.reasons;
  newJob.customCoverLetter = evaluation.customCoverLetter;
  newJob.quickColdPitch = evaluation.quickColdPitch;

  jobs.unshift(newJob);
  writeJSON('jobs.json', jobs);

  res.json({ success: true, job: newJob });
});

// Update Job Kanban Stage
app.patch('/api/jobs/:id/stage', async (req, res) => {
  const { id } = req.params;
  const { stage, notes } = req.body;
  const validStages = ['discovered', 'applied', 'shortlisted', 'interview', 'offer', 'rejected'];

  if (!validStages.includes(stage)) {
    return res.status(400).json({ error: `Invalid stage. Must be one of: ${validStages.join(', ')}` });
  }

  const jobs = readJSON('jobs.json', []);
  const index = jobs.findIndex(j => j.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const prevStage = jobs[index].status;
  jobs[index].status = stage;
  if (notes) jobs[index].notes = notes;
  if (stage === 'applied' && !jobs[index].appliedAt) {
    jobs[index].appliedAt = new Date().toISOString();
  }

  writeJSON('jobs.json', jobs);

  // If moved to interview or offer, trigger WhatsApp alert!
  if (stage === 'interview' || stage === 'offer') {
    await sendWhatsAppMessage({
      type: stage === 'offer' ? 'OFFER_RECEIVED' : 'INTERVIEW_CALL',
      company: jobs[index].company,
      role: jobs[index].title,
      location: jobs[index].location,
      status: stage === 'offer' ? '🎉 Job Offer Received!' : '📅 Interview Scheduled'
    });
  }

  res.json({ success: true, job: jobs[index], prevStage, newStage: stage });
});

// --- PROFILE ROUTES ---
app.get('/api/profile', (req, res) => {
  const profile = readJSON('profile.json', {});
  res.json(profile);
});

app.put('/api/profile', (req, res) => {
  const updated = req.body;
  writeJSON('profile.json', updated);
  res.json({ success: true, profile: updated });
});

// --- WHATSAPP & NOTIFICATIONS ROUTES ---
app.get('/api/notifications', (req, res) => {
  const notifications = readJSON('notifications.json', []);
  res.json(notifications);
});

app.post('/api/notifications/send-test', async (req, res) => {
  const { type, company, role, location, customMessage } = req.body;
  const result = await sendWhatsAppMessage({
    type: type || 'APPLICATION_SUBMITTED',
    company: company || 'Paytm',
    role: role || 'Frontend Developer',
    location: location || 'Noida',
    customMessage
  });
  res.json({ success: true, notification: result });
});

// --- EMAIL RESPONSE TRACKER ROUTES ---
app.get('/api/emails', (req, res) => {
  const emailLogs = readJSON('email_logs.json', []);
  res.json(emailLogs);
});

// Webhook for incoming real emails (from Zapier, n8n, or Gmail IMAP script)
app.post('/api/emails/webhook', async (req, res) => {
  const { sender, company, subject, body, receivedAt } = req.body;
  if (!subject) {
    return res.status(400).json({ error: 'Email subject is required' });
  }

  const result = await processIncomingRecruiterEmail({
    sender: sender || 'recruiter@company.com',
    company,
    subject,
    body: body || '',
    receivedAt
  });

  res.json({ success: true, ...result });
});

// Email Simulator Endpoint for instant user testing
app.post('/api/emails/simulate', async (req, res) => {
  const { scenario, companyName } = req.body;

  const scenarios = {
    interview: {
      company: companyName || 'Paytm',
      sender: 'hr-talent@paytm.com',
      subject: `Invitation for Round 1 Technical Discussion - Frontend Developer at ${companyName || 'Paytm'}`,
      body: `Dear Candidate, We were impressed with your application and your React.js background. We would like to invite you for a 45-minute technical discussion via Google Meet this Thursday at 3:00 PM. Please confirm your availability.`
    },
    assessment: {
      company: companyName || 'Zomato',
      sender: 'hiring-eval@zomato.com',
      subject: `Zomato Online Coding Assessment Link - UI / Frontend Role`,
      body: `Hello, Thank you for applying for the Frontend Developer position. As the next step, please complete this 60-minute practical coding assessment on HackerRank within 48 hours: https://hackerrank.com/test/zomato-ui-evaluation`
    },
    shortlist: {
      company: companyName || 'Swiggy',
      sender: 'careers@swiggy.in',
      subject: `Your Profile is Shortlisted for Customer Support Specialist - Swiggy`,
      body: `Hi, Your resume and CRM customer handling profile have been shortlisted by our customer operations team in Noida. Our recruiter will be calling you today between 2 PM to 5 PM for initial phone screening.`
    },
    rejection: {
      company: companyName || 'Concentrix',
      sender: 'no-reply@concentrix.com',
      subject: `Update regarding your application at Concentrix`,
      body: `Thank you for taking the time to apply. After careful consideration, we have chosen to proceed with other candidates whose qualifications more closely align with the immediate requirements.`
    }
  };

  const selected = scenarios[scenario] || scenarios.interview;
  const result = await processIncomingRecruiterEmail(selected);
  res.json({ success: true, scenario, ...result });
});

// --- GOOGLE SHEETS SYNC ROUTES ---
app.get('/api/sheets/export-csv', (req, res) => {
  const jobs = readJSON('jobs.json', []);
  const { headers, rows } = generateGoogleSheetsRows(jobs);
  const csvContent = convertToCSV(headers, rows);

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="job_agent_applications.csv"');
  res.send(csvContent);
});

app.post('/api/sheets/sync', async (req, res) => {
  const jobs = readJSON('jobs.json', []);
  const result = await syncWithGoogleSheetWebhook(jobs);
  res.json(result);
});

// --- SETTINGS ROUTES ---
app.get('/api/settings', (req, res) => {
  const settings = readJSON('settings.json', {});
  res.json(settings);
});

app.put('/api/settings', (req, res) => {
  const updated = req.body;
  writeJSON('settings.json', updated);
  initScheduler();
  res.json({ success: true, settings: updated });
});

// --- BROWSER AUTOMATION ROUTE ---
app.post('/api/browser/open', (req, res) => {
  const { portal, query, location } = req.body;
  const result = launchPortalSearch({ portal, query, location });
  res.json(result);
});

// --- AI MOCK INTERVIEW ROUTES ---
app.get('/api/interview/questions', (req, res) => {
  const { track } = req.query; // 'frontend' | 'customerSupport' | 'hr'
  if (track && INTERVIEW_QUESTION_BANK[track]) {
    return res.json({ track, questions: INTERVIEW_QUESTION_BANK[track] });
  }
  res.json({ questions: INTERVIEW_QUESTION_BANK });
});

app.post('/api/interview/evaluate', (req, res) => {
  const { track, questionId, candidateAnswer } = req.body;
  if (!candidateAnswer) {
    return res.status(400).json({ error: 'Candidate answer is required' });
  }
  const result = evaluateInterviewAnswer({ track, questionId, candidateAnswer });
  res.json(result);
});

// --- RECRUITER COLD EMAIL DISPATCHER ROUTES ---
app.get('/api/cold-email/logs', (req, res) => {
  res.json(getColdEmailLogs());
});

app.post('/api/cold-email/send', async (req, res) => {
  const { to, company, role, subject, body } = req.body;
  const result = await sendColdEmail({ to, company, role, subject, body });
  res.json(result);
});

// Get Gmail Dispatcher config & status
app.get('/api/cold-email/config', (req, res) => {
  const config = getEmailDispatcherConfig();
  res.json({
    ...config,
    gmailAppPassword: config.gmailAppPassword ? '••••••••••••••••' : ''
  });
});

// Save Gmail Dispatcher App Password & settings
app.post('/api/cold-email/config', (req, res) => {
  const { gmailAppPassword, senderEmail, senderName } = req.body;
  const updated = updateEmailDispatcherConfig({ gmailAppPassword, senderEmail, senderName });
  res.json({
    success: true,
    config: {
      ...updated,
      gmailAppPassword: updated.gmailAppPassword ? '••••••••••••••••' : ''
    }
  });
});

// Test Real Email Dispatch to verify inbox & sent delivery
app.post('/api/cold-email/test-send', async (req, res) => {
  const { targetEmail } = req.body;
  const result = await sendTestEmail({ targetEmail });
  res.json(result);
});

// --- CONVERSATIONAL VOICE & TEXT AI ASSISTANT ---
app.post('/api/chat/command', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

  const pLower = prompt.toLowerCase();
  const profile = readJSON('profile.json', {});
  const jobs = readJSON('jobs.json', []);
  const emails = readJSON('email_logs.json', []);

  let replyText = '';
  let actionTaken = null;
  let actionData = null;

  // 1. AUTONOMOUS BULK APPLY & AUTO RECRUITER COLD EMAIL DISPATCH
  // Handles:
  // - "agar bolu sabhi company main apply kardo agent khud apply kare , or company ko automatically email bhi kare"
  // - "sabhi company main apply kardo", "sab me apply kar do", "apply all companies"
  // - "सब में अप्लाई कर दो", "सारे कंपनी को मेल कर दो", "खुद अप्लाई करे"
  const isApplyAllAndEmail = (
    /(sabhi|sab|saare|sari|all|har ek|every|सभी|सारे|सब|प्रत्येक|हर\s*एक)\s*(company|companies|jobs|job|vacanc(y|ies)|कंपनी|कम्पनी|कम्पनियां|नौकरी)?\s*(mein|me|main|में)?\s*(apply|kar do|kardo|kare|kar de|अप्लाई|आवेदन|कर\s*दो|करदो|कर\s*दें)/i.test(pLower) ||
    /(apply\s*(to\s*)?all|bulk\s*apply|auto\s*apply|सब\s*में\s*अप्लाई|सारे\s*में\s*अप्लाई)/i.test(pLower) ||
    (/(agent\s*khud\s*apply|khud\s*apply|automatically\s*apply|sab\s*me\s*apply|apply\s*kare|खुद\s*अप्लाई|अपने\s*आप\s*अप्लाई)/i.test(pLower)) ||
    (/(apply|apply\s*kardo|अप्लाई)\b/i.test(pLower) && /(email\s*(bhi\s*)?(bhejo|karo|kare|kardo)|automatically\s*email|email\s*karo|email\s*bhi\s*kare|मेल|ईमेल|भेजो)/i.test(pLower)) ||
    (/(sabhi|sab|all|सभी|सारे|सब)\s*(company|companies|कंपनी).*apply.*email/i.test(pLower))
  );

  // SINGLE COMPANY APPLY & COLD EMAIL DISPATCH
  // Handles:
  // - "Flipkart ko mail kardo", "Razorpay ko email bhejo", "company mail kardo"
  // - "फ्लिपकार्ट को मेल कर दो", "मेल कर दो", "कंपनी को मेल कर दो", "ईमेल कर दो"
  const targetJobDetected = extractTargetCompany(pLower, jobs);
  const isSingleCompanyMail = (
    /(mail|email|cold\s*mail|मेल|ईमेल|ई-मेल|संदेश)\s*(kardo|kar do|bhejo|bhej do|kare|kar de|send|karo|कर\s*दो|करदो|करो|भेजो|भेज\s*दो|कर\s*दें|कर\s*दीजिए|भेजें|भेजना)/i.test(pLower) ||
    /(ko|को)\s*(mail|email|मेल|ईमेल)\s*(kardo|kar do|bhejo|bhej do|karo|kare|kar de|send|कर\s*दो|करदो|करो|भेजो|भेज\s*दो|कर\s*दें|भेजें)/i.test(pLower) ||
    /(company\s*mail\s*kardo|company\s*ko\s*mail|is\s*company\s*ko\s*mail|company\s*email|कंपनी\s*को\s*मेल|कंपनी\s*मेल|मेल\s*करो|मेल\s*कर\s*दो|ईमेल\s*कर\s*दो|इस\s*कंपनी\s*को\s*मेल|उस\s*कंपनी\s*को\s*मेल)/i.test(pLower) ||
    ((/(apply|mail|email|अप्लाई|आवेदन|मेल|ईमेल)\b/i.test(pLower)) && targetJobDetected !== null)
  ) && !isApplyAllAndEmail;

  // FRONTEND FRESHER / 1-YEAR EXPERIENCE JOB INQUIRY ACROSS INDIA
  // Handles:
  // - "jaise main bolunga india main kaha frontend job 1 year experiance ya fresher keliye job hain"
  // - "इंडिया में कहां फ्रंटएंड जॉब 1 साल एक्सपीरियंस या फ्रेशर के लिए है"
  const isFrontendFresherInquiry = (
    (/(frontend|front\s*end|ui|react|web\s*developer|फ्रंटएंड|फ्रंट\s*एंड|रिएक्ट|वेब\s*डेवलपर)/i.test(pLower) && 
     /(1\s*year|1\s*yr|1\s*saal|fresher|freshers|0-1|0-2|experiance|experience|1\s*साल|१\s*साल|एक\s*साल|फ्रेशर|फ्रेशर्स|अनुभव)/i.test(pLower)) ||
    (/(frontend|front\s*end|ui|react|फ्रंटएंड).*(job|jobs|opening|openings|vacancy|vacancies|kaha|kahan|india|जॉब|नौकरी|कहां|कहाँ|इंडिया|भारत)/i.test(pLower) && /(fresher|freshers|1\s*year|1\s*yr|experiance|experience|फ्रेशर|1\s*साल|अनुभव)/i.test(pLower)) ||
    (/(india\s*(main|mein)?\s*(kaha|kahan).*frontend|इंडिया\s*में\s*(कहा|कहाँ|कहां).*फ्रंटएंड)/i.test(pLower)) ||
    (/(kaha|kahan|कहा|कहाँ|कहां).*frontend.*(fresher|1\s*year|1\s*yr|फ्रेशर|1\s*साल)/i.test(pLower))
  );

  // 2. APPLICATION STATUS INQUIRY
  // Handles:
  // - "main agent se kahunga mujhe status btaoo maine jaha job apply kiya hain wo bataye"
  // - "स्टेटस बताओ", "स्थिति बताओ", "मैंने कहां जॉब अप्लाई किया है"
  const isStatusInquiry = (
    /(status|kahan apply|kaha apply|applied|meri application|job apply|current status|kya status|status batao|status btao|status bataye|batao.*apply|btao.*apply|apply.*status|स्टेटस|स्थिति|कहाँ\s*अप्लाई|कहा\s*अप्लाई)/i.test(pLower) ||
    /(jaha|jahan|maine|जहां|जहाँ|मैंने)\s*(job|jobs|नौकरी)?\s*(apply|kiya|kiye|अप्लाई)?\s*(hai|hain|wo|woh|batao|btao|bataye|bataiye|है|बताओ|बताएं|दिखाओ)?/i.test(pLower) ||
    /(maine\s*jaha\s*job\s*apply|maine\s*jahan\s*job\s*apply|jaha\s*job\s*apply\s*kiya|jaha\s*apply\s*kiya|स्टेटस\s*बताओ|कहाँ\s*अप्लाई\s*किया)/i.test(pLower)
  );

  // 3. JOB OPENINGS IN NOIDA, DELHI NCR, GURGAON OR ANY INDIAN LOCATION / STATE INQUIRY
  const hasNoida = /(noida|greater noida|नोएडा|नॉएडा)/i.test(pLower);
  const hasDelhi = /(delhi|new delhi|ncr|दिल्ली|नई दिल्ली)/i.test(pLower);
  const hasGurgaon = /(gurgaon|gurugram|gurugon|गुड़गांव|गुरुग्राम)/i.test(pLower);
  const hasBangalore = /(bangalore|bengaluru|blr|karnataka|बैंगलोर|बेंगलुरु|कर्नाटक)/i.test(pLower);
  const hasHyderabad = /(hyderabad|hyd|telangana|हैदराबाद|तेलंगाना)/i.test(pLower);
  const hasPune = /(pune|पुणे)/i.test(pLower);
  const hasMumbai = /(mumbai|bombay|navi mumbai|maharashtra|मुंबई|महाराष्ट्र)/i.test(pLower);
  const hasChennai = /(chennai|tamil nadu|चेन्नई)/i.test(pLower);
  const hasKolkata = /(kolkata|west bengal|कोलकाता)/i.test(pLower);
  const hasRemote = /(remote|wfh|work from home|ghar se|रिमोट|घर से)/i.test(pLower);
  const hasAllIndiaOrAny = /(india|all india|pan india|kisi bhi location|kisi bhi state|har state|kisi bhi shahar|kahi bhi|any location|any state|har jagah|pure bharat|bharat|state|इंडिया|भारत|पूरे भारत|किसी भी राज्य|राज्य|किसी भी शहर)/i.test(pLower);

  const hasLocationMention = hasNoida || hasDelhi || hasGurgaon || hasBangalore || hasHyderabad || hasPune || hasMumbai || hasChennai || hasKolkata || hasRemote || hasAllIndiaOrAny;

  const isOpeningsInquiry = (
    hasLocationMention && 
    /(opening|openings|vacancy|vacancies|kaha|kahan|open|jobs?|available|hiring|company|companies|batao|btao|bataye|dikhao|bhejo|chahiye|list|ओपनिंग|वेकेंसी|वैकेंसी|कहा|कहाँ|कहां|नौकरी|जॉब|कंपनी|बताओ|बताएं|दिखाओ)/i.test(pLower)
  ) || (
    /(company|companies|कंपनी|कम्पनी)/i.test(pLower) && /(kaha|kahan|open|opening|vacancy|hiring|job|कहा|कहाँ|कहां|ओपन|नौकरी)/i.test(pLower)
  ) || (
    /(opening|openings|vacancy|vacancies|kaha job|kahan job|kaha open|kahan open|कहा जॉब|कहाँ जॉब|कहा ओपन)/i.test(pLower) && /(kaha|kahan|hai|hein|batao|btao|bataye|dikhao|search|open|list|बताओ|दिखाओ)/i.test(pLower)
  ) || (
    /(kaha kaha open hain|kahan kahan open hai|kaha open hai|kahan open hai|कहा कहा ओपन है|कहाँ कहाँ ओपन है)/i.test(pLower)
  );

  if (isApplyAllAndEmail) {
    const result = await executeAutonomousApplyAll({ source: 'AI Voice Command' });
    const companyNames = result.appliedJobs.map(j => j.company).slice(0, 5).join(', ');
    actionTaken = 'APPLY_ALL_EXECUTED';
    actionData = {
      count: result.count,
      appliedJobs: result.appliedJobs,
      emailsDispatched: result.emailsDispatched
    };
    replyText = `Mehrab, maine aapke order par sabhi ${result.count} companies mein autonomously apply kar diya hai! ${companyNames} ke HR recruiters ko tailored cover letter aur cold email dispatch kar diya gaya hai, aur aapke WhatsApp +91 XXXXXXXXXX par confirmation alert bhej diya hai!`;
  } else if (isSingleCompanyMail) {
    const jobToApply = targetJobDetected || jobs.find(j => 
      (j.title.toLowerCase().includes('frontend') || j.title.toLowerCase().includes('ui') || j.title.toLowerCase().includes('react'))
    ) || jobs[0];

    const result = await executeSingleCompanyApplyAndEmail({ job: jobToApply, source: 'Voice Command' });
    actionTaken = 'SINGLE_COMPANY_APPLIED_AND_EMAILED';
    actionData = {
      job: result.job,
      company: result.job.company,
      role: result.job.title,
      recruiterEmail: result.recruiterEmail,
      location: result.job.location,
      salary: result.job.salary,
      experience: result.job.experience,
      gmailComposeUrl: result.gmailComposeUrl,
      isRealSmtpSent: result.isRealSmtpSent,
      deliveryStatus: result.deliveryStatus,
      needsAppPassword: result.needsAppPassword
    };

    if (result.isRealSmtpSent) {
      replyText = `Ji Mehrab! Maine ${result.job.company} ko aapka ${result.job.title} role ke liye real Gmail SMTP se cold email bhej diya hai! Email aapke Gmail Sent folder aur Inbox dono mein aa chuka hai, aur WhatsApp alert bhi dispatch ho gaya hai!`;
    } else {
      replyText = `Ji Mehrab! Maine ${result.job.company} ko aapka ${result.job.title} application prepare kar diya hai. Recruiter address (${result.recruiterEmail}) ke saath screen par pre-filled 1-Click Gmail link available hai. Click karke 'Send' dabate hi aapke real Gmail Sent folder mein record ho jayega!`;
    }
  } else if (isFrontendFresherInquiry) {
    const frontendJobs = jobs.filter(j => {
      const t = (j.title || '').toLowerCase();
      const s = (j.skillsRequired || []).map(x => x.toLowerCase()).join(' ');
      const desc = (j.description || '').toLowerCase();
      return t.includes('frontend') || t.includes('front end') || t.includes('ui') || t.includes('react') || 
             s.includes('react') || s.includes('frontend') || desc.includes('frontend');
    });

    const targetList = frontendJobs.length > 0 ? frontendJobs : jobs;
    targetList.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

    const top4Summary = targetList.slice(0, 5).map((j, i) => `${i + 1}. ${j.company} (${j.title}, ${j.location}, Exp: ${j.experience})`).join(', ');

    actionTaken = 'FRONTEND_FRESHER_OPENINGS';
    actionData = {
      role: 'Frontend Developer (Fresher & 1-Year Experience)',
      totalFound: targetList.length,
      openings: targetList.map(j => ({
        ...j,
        recruiterEmail: COMPANY_RECRUITER_EMAILS[j.company] || `careers@${j.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`
      }))
    };

    replyText = `Mehrab, India mein 1 year experience aur freshers ke liye top Frontend Developer roles in companies mein open hain: ${top4Summary}. Aap mujhe bol sakte hain: '[Company Name] ko mail kardo' (jaise: 'Flipkart ko mail kardo' ya 'Razorpay ko mail kardo') aur main turant email bhej dunga!`;
  } else if (isStatusInquiry) {
    const coldLogs = readJSON('cold_emails.json', []);
    const incomingEmails = readJSON('email_logs.json', []);
    const appliedJobs = jobs.filter(j => j.status === 'applied');
    const interviewJobs = jobs.filter(j => j.status === 'interview');
    const shortlistedJobs = jobs.filter(j => j.status === 'shortlisted');
    actionTaken = 'APPLICATION_STATUS_REPORT';

    if (appliedJobs.length === 0 && interviewJobs.length === 0 && shortlistedJobs.length === 0) {
      replyText = `Mehrab, filhaal aapki koi submitted application pending nahi hai. Dashboard par jaakar shortlisted jobs ko review karein aur 'Approve & Apply' dabayein!`;
      actionData = { appliedJobs: [], totalApplied: 0 };
    } else {
      const parts = [];
      if (interviewJobs.length > 0) {
        parts.push(`${interviewJobs.map(j => `${j.company} (${j.title})`).join(' aur ')} se Interview call scheduled hai`);
      }
      if (appliedJobs.length > 0) {
        parts.push(`${appliedJobs.slice(0, 4).map(j => `${j.company} (${j.title})`).join(', ')} mein application successfully submitted hai aur cold email dispatch ho chuka hai`);
      }
      if (shortlistedJobs.length > 0) {
        parts.push(`${shortlistedJobs.length} companies shortlist hain jahan turant apply kiya ja sakta hai`);
      }

      replyText = `Mehrab, aapki live application status report: ${parts.join('. ')}. Jaise hi koi naya recruiter response aayega, aapke phone +91 XXXXXXXXXX par WhatsApp alert aayega!`;
      
      const allActive = [...interviewJobs, ...appliedJobs, ...shortlistedJobs];
      const enrichedApplied = allActive.map(job => {
        const matchingEmail = coldLogs.find(e => e.company?.toLowerCase() === job.company?.toLowerCase()) ||
          incomingEmails.find(e => e.company?.toLowerCase() === job.company?.toLowerCase());
        const recEmail = matchingEmail?.to || COMPANY_RECRUITER_EMAILS[job.company] || `careers@${job.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;
        return {
          ...job,
          coldEmailSent: !!matchingEmail || job.status === 'applied',
          recruiterEmail: recEmail,
          appliedAtFormatted: job.appliedAt ? new Date(job.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : null,
          gmailComposeUrl: matchingEmail?.gmailComposeUrl || buildGmailWebUrl({
            to: recEmail,
            subject: `Job Application: ${job.title} - ${profile.name || 'Md Mehrab Ali'}`,
            body: job.customCoverLetter || job.quickColdPitch || ''
          })
        };
      });

      actionData = {
        appliedJobs: enrichedApplied,
        totalApplied: appliedJobs.length,
        interviewCount: interviewJobs.length,
        shortlistedCount: shortlistedJobs.length
      };
    }
  } else if (isOpeningsInquiry) {
    let targetLocationName = 'Noida, Delhi NCR & All India';
    let matchedJobs = [];

    // Filter by specific location if requested, otherwise provide All India & NCR breakdown
    if (hasBangalore && !hasNoida && !hasDelhi && !hasGurgaon) {
      targetLocationName = 'Bangalore (Karnataka)';
      matchedJobs = jobs.filter(j => (j.location || '').toLowerCase().includes('bangalore') || (j.state || '').toLowerCase().includes('karnataka'));
    } else if (hasHyderabad && !hasNoida && !hasDelhi && !hasGurgaon) {
      targetLocationName = 'Hyderabad (Telangana)';
      matchedJobs = jobs.filter(j => (j.location || '').toLowerCase().includes('hyderabad') || (j.state || '').toLowerCase().includes('telangana'));
    } else if ((hasPune || hasMumbai) && !hasNoida && !hasDelhi && !hasGurgaon) {
      targetLocationName = 'Pune & Mumbai (Maharashtra)';
      matchedJobs = jobs.filter(j => (j.location || '').toLowerCase().includes('pune') || (j.location || '').toLowerCase().includes('mumbai') || (j.state || '').toLowerCase().includes('maharashtra'));
    } else if (hasRemote && !hasNoida && !hasDelhi && !hasGurgaon) {
      targetLocationName = 'Remote (Pan-India)';
      matchedJobs = jobs.filter(j => j.isRemote || (j.location || '').toLowerCase().includes('remote'));
    } else if ((hasNoida || hasDelhi || hasGurgaon) && !hasAllIndiaOrAny && !hasBangalore && !hasHyderabad && !hasPune) {
      targetLocationName = 'Noida, Delhi NCR & Gurgaon';
      matchedJobs = jobs.filter(j => {
        const loc = (j.location || '').toLowerCase();
        return loc.includes('noida') || loc.includes('delhi') || loc.includes('gurgaon') || loc.includes('gurugram') || loc.includes('ncr');
      });
    } else {
      // "noida delhi gurugon ya indiaa ke kisi bhi location ya state main" or All India query
      targetLocationName = 'Noida, Delhi NCR, Gurgaon & Pan-India (All States)';
      matchedJobs = [...jobs];
    }

    if (matchedJobs.length === 0) matchedJobs = jobs;
    matchedJobs.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

    // Grouping by regions for interactive location pills in UI
    const regions = [
      { id: 'all', name: '🇮🇳 All India', count: jobs.length },
      { id: 'ncr', name: '📍 Noida & Delhi NCR', count: jobs.filter(j => (j.location || '').toLowerCase().includes('noida') || (j.location || '').toLowerCase().includes('delhi')).length },
      { id: 'gurgaon', name: '📍 Gurgaon (Haryana)', count: jobs.filter(j => (j.location || '').toLowerCase().includes('gurgaon') || (j.location || '').toLowerCase().includes('gurugram')).length },
      { id: 'bangalore', name: '📍 Bangalore (Karnataka)', count: jobs.filter(j => (j.location || '').toLowerCase().includes('bangalore')).length },
      { id: 'hyderabad', name: '📍 Hyderabad (Telangana)', count: jobs.filter(j => (j.location || '').toLowerCase().includes('hyderabad')).length },
      { id: 'pune_mumbai', name: '📍 Pune & Mumbai', count: jobs.filter(j => (j.location || '').toLowerCase().includes('pune') || (j.location || '').toLowerCase().includes('mumbai')).length },
      { id: 'remote', name: '🌐 Remote (India)', count: jobs.filter(j => j.isRemote || (j.location || '').toLowerCase().includes('remote')).length }
    ].filter(r => r.count > 0);

    const topOpenings = matchedJobs.slice(0, 8);
    const top4Summary = topOpenings.slice(0, 4).map((j, i) => `${i + 1}. ${j.company} mein ${j.title} (${j.location}, ${j.salary})`).join(', ');

    if (hasAllIndiaOrAny || (hasNoida && (hasBangalore || hasPune || hasHyderabad || hasAllIndiaOrAny))) {
      replyText = `Mehrab, Noida, Delhi NCR, Gurgaon ke saath-saath India ke pramukh IT hubs (Bangalore, Hyderabad, Pune, Mumbai aur Remote) mein total ${matchedJobs.length} active company openings open hain! Top openings hain: ${top4Summary}. Maine screen par location-wise filter tabs aur instant Apply & Email options available kar diye hain!`;
    } else {
      replyText = `Mehrab, ${targetLocationName} ke liye ${matchedJobs.length} active company openings mili hain! Top openings hain: ${top4Summary}. Maine screen par inke direct apply links aur instant email options available kar diye hain!`;
    }

    actionTaken = 'JOB_OPENINGS_FOUND';
    actionData = {
      location: targetLocationName,
      totalFound: matchedJobs.length,
      regions,
      openings: topOpenings.map(j => ({
        ...j,
        recruiterEmail: COMPANY_RECRUITER_EMAILS[j.company] || `careers@${j.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`
      }))
    };
  }
  // 4. WhatsApp notification commands
  else if (pLower.includes('whatsapp') && (pLower.includes('message') || pLower.includes('bhejo') || pLower.includes('send') || pLower.includes('alert'))) {
    const notif = await sendWhatsAppMessage({
      type: 'APPLICATION_SUBMITTED',
      company: 'Paytm',
      role: 'Frontend Developer (React.js)',
      location: 'Noida',
      status: 'Applied'
    });
    actionTaken = 'WHATSAPP_SENT';
    actionData = notif;
    replyText = `Mehrab, maine aapke phone number +91 XXXXXXXXXX par WhatsApp alert bhej diya hai! Paytm application confirm ho gaya hai.`;
  }
  // 5. Scan & Discover jobs
  else if (pLower.includes('search') || pLower.includes('scan') || pLower.includes('dhundo') || pLower.includes('find job')) {
    const scanResult = await executeScan('Voice Assistant Trigger');
    actionTaken = 'SCAN_COMPLETED';
    replyText = `Mehrab, job scan complete ho gaya hai! Noida, Delhi NCR aur Remote mein total ${jobs.length} jobs shortlist ho chuki hain.`;
  }
  // 6. Recruiter response inquiry
  else if (pLower.includes('recruiter') || pLower.includes('email') || pLower.includes('response') || pLower.includes('interview')) {
    const latestInterview = jobs.find(j => j.status === 'interview');
    if (latestInterview) {
      replyText = `Mehrab, acchi khabar hai! ${latestInterview.company} se ${latestInterview.title} ke liye interview ka response aaya hua hai. Kripya apna email candidate@example.com check karein!`;
    } else {
      replyText = `Filhaal recruiter responses monitor ho rahe hain. Jaise hi koi interview call aayega, turant aapke phone XXXXXXXXXX par WhatsApp alert aayega.`;
    }
  }
  // 7. Mock Interview voice trigger
  else if (pLower.includes('interview') && (pLower.includes('mock') || pLower.includes('practice') || pLower.includes('shuru') || pLower.includes('start') || pLower.includes('tayari') || pLower.includes('coach'))) {
    actionTaken = 'START_MOCK_INTERVIEW';
    replyText = `Bilkul Mehrab! Main aapka AI Mock Interview Coach activate kar raha hoon. Aap Frontend ya Customer Support role ke liye practice shuru kar sakte hain!`;
  }
  // 6. General intelligent assistant response
  else {
    replyText = `Ji Mehrab! Main aapka AI Job Agent hoon. Aap mujhse bol sakte hain: "LinkedIn open karke jobs search karo", "Naukri open karo", "WhatsApp par message bhejo", ya "Shortlisted jobs apply karo". Main turant execute karunga!`;
  }

  res.json({
    replyText,
    actionTaken,
    actionData,
    spokenBy: 'AI Job Assistant'
  });
});

// --- N8N BACKEND WEBHOOK ENDPOINTS ---
app.post('/api/n8n/trigger', async (req, res) => {
  const { action, payload } = req.body;
  if (action === 'scan') {
    const result = await executeScan('n8n Webhook Trigger');
    return res.json({ success: true, result });
  } else if (action === 'send_whatsapp') {
    const notif = await sendWhatsAppMessage(payload || {
      type: 'APPLICATION_SUBMITTED',
      company: 'XYZ Tech',
      role: 'Customer Support Executive',
      location: 'Noida'
    });
    return res.json({ success: true, notification: notif });
  } else if (action === 'process_email') {
    const emailResult = await processIncomingRecruiterEmail(payload);
    return res.json({ success: true, result: emailResult });
  }
  res.json({ success: true, message: 'n8n webhook received successfully' });
});

app.get('/api/n8n/workflow', (req, res) => {
  const filePath = path.join(__dirname, '..', 'n8n', 'job_agent_n8n_workflow.json');
  if (fs.existsSync(filePath)) {
    res.download(filePath, 'job_agent_n8n_workflow.json');
  } else {
    res.status(404).json({ error: 'Workflow file not found' });
  }
});

app.get('/api/n8n/status', async (req, res) => {
  const axios = require('axios');
  try {
    await axios.get('http://localhost:5678/healthz', { timeout: 1500 });
    res.json({ isRunning: true, url: 'http://localhost:5678' });
  } catch (err) {
    res.json({ isRunning: false, url: 'http://localhost:5678' });
  }
});

app.post('/api/n8n/launch', (req, res) => {
  const { openUrlInOsBrowser } = require('./services/browserLauncher');
  openUrlInOsBrowser('http://localhost:5678');
  res.json({ success: true, message: 'Opening n8n in browser: http://localhost:5678' });
});

// --- SERVE CLIENT STATIC ASSETS ---
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Start scheduler and listen
initScheduler();

app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🤖 AI Job Search & WhatsApp Agent Server running!`);
  console.log(`📍 API Base: http://localhost:${PORT}`);
  console.log(`=================================================`);
});
