const { readJSON, writeJSON } = require('./storage');
const { sendWhatsAppMessage } = require('./whatsappService');

function classifyEmailContent(subject, body, sender) {
  const fullText = `${subject} ${body}`.toLowerCase();

  let category = 'GENERAL_REPLY';
  let updateMessage = 'Update received from recruiter';
  let actionRequired = 'Please review the email details.';
  let urgency = 'medium';

  if (/interview|discussion|call with hiring manager|zoom|google meet|teams link|schedule a time|round 1|technical round/.test(fullText)) {
    category = 'INTERVIEW_INVITE';
    updateMessage = 'Interview invitation received!';
    actionRequired = 'Urgent: Please check your email to confirm the interview slot.';
    urgency = 'high';
  } else if (/assessment|hackerrank|coderbyte|test link|aptitude test|online test|technical test/.test(fullText)) {
    category = 'ASSESSMENT_TEST';
    updateMessage = 'Online Technical / Aptitude Assessment Link received';
    actionRequired = 'Complete the test before the specified deadline.';
    urgency = 'high';
  } else if (/shortlist|next step|next round|pleased to inform|selected for/.test(fullText)) {
    category = 'SHORTLISTED';
    updateMessage = 'Profile shortlisted for the next evaluation stage!';
    actionRequired = 'Keep your phone and resume ready for recruiter call.';
    urgency = 'medium';
  } else if (/regret|not moving forward|other candidates|unfortunate|future reference|position has been filled/.test(fullText)) {
    category = 'REJECTION';
    updateMessage = 'Application update: Not moving forward at this time';
    actionRequired = 'Logged in tracker. Focus on other shortlisted applications!';
    urgency = 'low';
  } else if (/application received|thank you for applying|received your resume/.test(fullText)) {
    category = 'APPLICATION_ACK';
    updateMessage = 'Application officially acknowledged by company HR';
    actionRequired = 'No immediate action required. Under recruiter review.';
    urgency = 'low';
  }

  return { category, updateMessage, actionRequired, urgency };
}

async function processIncomingRecruiterEmail({ sender, company, subject, body, receivedAt = new Date().toISOString() }) {
  const emailLogs = readJSON('email_logs.json', []);
  const jobs = readJSON('jobs.json', []);
  const logs = readJSON('agent_logs.json', []);

  const classification = classifyEmailContent(subject, body, sender);

  // Attempt to identify or match company from existing jobs
  let matchedJob = null;
  if (company) {
    matchedJob = jobs.find(j => j.company.toLowerCase().includes(company.toLowerCase()) || company.toLowerCase().includes(j.company.toLowerCase()));
  } else {
    matchedJob = jobs.find(j => subject.toLowerCase().includes(j.company.toLowerCase()) || body.toLowerCase().includes(j.company.toLowerCase()));
    if (matchedJob) company = matchedJob.company;
  }

  const finalCompany = company || 'Hiring Partner Company';
  const finalRole = matchedJob ? matchedJob.title : 'Applicant Role';

  const emailRecord = {
    id: `email-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    sender,
    company: finalCompany,
    role: finalRole,
    subject,
    body,
    receivedAt,
    category: classification.category,
    updateMessage: classification.updateMessage,
    actionRequired: classification.actionRequired,
    urgency: classification.urgency,
    matchedJobId: matchedJob ? matchedJob.id : null
  };

  emailLogs.unshift(emailRecord);
  if (emailLogs.length > 100) emailLogs.pop();
  writeJSON('email_logs.json', emailLogs);

  // Update job status if matched
  if (matchedJob) {
    if (classification.category === 'INTERVIEW_INVITE') {
      matchedJob.status = 'interview';
      matchedJob.interviewDate = new Date().toISOString();
    } else if (classification.category === 'REJECTION') {
      matchedJob.status = 'rejected';
    } else if (classification.category === 'ASSESSMENT_TEST') {
      matchedJob.status = 'assessment';
    }
    writeJSON('jobs.json', jobs);
  }

  // Add agent log
  const agentLog = {
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    message: `[Email Tracker] Recruiter response from ${finalCompany}: "${classification.updateMessage}" (${classification.category})`,
    type: classification.category === 'INTERVIEW_INVITE' ? 'success' : 'info'
  };
  logs.unshift(agentLog);
  writeJSON('agent_logs.json', logs);

  // Trigger WhatsApp notification for important recruiter updates
  let whatsappNotification = null;
  if (['INTERVIEW_INVITE', 'ASSESSMENT_TEST', 'SHORTLISTED'].includes(classification.category)) {
    whatsappNotification = await sendWhatsAppMessage({
      type: 'RECRUITER_RESPONSE',
      company: finalCompany,
      role: finalRole,
      update: classification.updateMessage,
      action: classification.actionRequired
    });
  }

  return {
    emailRecord,
    classification,
    whatsappNotification
  };
}

module.exports = {
  classifyEmailContent,
  processIncomingRecruiterEmail
};
