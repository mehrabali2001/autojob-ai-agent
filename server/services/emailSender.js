/**
 * Recruiter Cold Email Sender & Real Gmail Dispatcher
 * Supports:
 * 1. Direct Real Gmail SMTP via Google App Password (appears directly in user's Gmail Sent & Inbox!)
 * 2. 1-Click Pre-filled Web Gmail Compose URLs
 * 3. Audit logging in cold_emails.json and agent_logs.json
 */

const nodemailer = require('nodemailer');
const { readJSON, writeJSON } = require('./storage');

function buildGmailWebUrl({ to, subject, body, cc = 'candidate@example.com' }) {
  const encTo = encodeURIComponent(to || '');
  const encSub = encodeURIComponent(subject || '');
  const encBody = encodeURIComponent(body || '');
  const encCc = encodeURIComponent(cc || '');
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encTo}&su=${encSub}&body=${encBody}&cc=${encCc}`;
}

function getEmailDispatcherConfig() {
  const settings = readJSON('settings.json', {});
  const dispatcher = settings.emailDispatcher || {};
  const senderEmail = process.env.GMAIL_USER || dispatcher.senderEmail || 'candidate@example.com';
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD || dispatcher.gmailAppPassword || '';
  const isConfigured = !!gmailAppPassword && gmailAppPassword.trim().length >= 8;

  return {
    senderEmail,
    senderName: dispatcher.senderName || 'Md Mehrab Ali',
    gmailAppPassword,
    isConfigured,
    smtpHost: dispatcher.smtpHost || 'smtp.gmail.com',
    smtpPort: dispatcher.smtpPort || 465,
    smtpSecure: dispatcher.smtpSecure !== false,
    ccSelf: dispatcher.ccSelf !== false
  };
}

function updateEmailDispatcherConfig({ gmailAppPassword, senderEmail, senderName }) {
  const settings = readJSON('settings.json', {});
  if (!settings.emailDispatcher) {
    settings.emailDispatcher = {};
  }

  if (gmailAppPassword !== undefined) {
    // Strip spaces in 16-character Google app passwords (e.g. "abcd efgh ijkl mnop")
    settings.emailDispatcher.gmailAppPassword = gmailAppPassword.replace(/\s+/g, '');
  }
  if (senderEmail) settings.emailDispatcher.senderEmail = senderEmail.trim();
  if (senderName) settings.emailDispatcher.senderName = senderName.trim();

  writeJSON('settings.json', settings);
  return getEmailDispatcherConfig();
}

/**
 * Send Cold Email to Recruiter
 * If Gmail App Password is configured, sends via real smtp.gmail.com!
 * When sent via Gmail SMTP, Google automatically places the sent email into Mehrab's Gmail Sent folder.
 */
async function sendColdEmail({ to, company, role, subject, body, senderName = 'Md Mehrab Ali' }) {
  const config = getEmailDispatcherConfig();
  const logs = readJSON('cold_emails.json', []);
  const recipient = to || 'recruiter@company.com';
  const mailSubject = subject || `Job Application: ${role} - ${senderName} (B.Tech CSE)`;
  const mailBody = body || '';
  const gmailComposeUrl = buildGmailWebUrl({ to: recipient, subject: mailSubject, body: mailBody, cc: config.senderEmail });

  let isRealSmtpSent = false;
  let deliveryStatus = 'Pre-filled Gmail Web Ready (Click to Send)';
  let messageId = null;
  let smtpError = null;

  if (config.isConfigured) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: config.senderEmail,
          pass: config.gmailAppPassword
        }
      });

      const info = await transporter.sendMail({
        from: `"${config.senderName}" <${config.senderEmail}>`,
        to: recipient,
        cc: config.ccSelf ? config.senderEmail : undefined,
        subject: mailSubject,
        text: mailBody,
        html: `
          <div style="font-family: Arial, sans-serif; font-size: 14px; color: #1e293b; line-height: 1.6; max-width: 650px;">
            <div style="white-space: pre-line; margin-bottom: 20px;">
              ${mailBody}
            </div>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <div style="font-size: 12px; color: #64748b;">
              <strong>Sent by:</strong> ${config.senderName} (<a href="mailto:${config.senderEmail}">${config.senderEmail}</a>)<br/>
              <strong>Portfolio / Resume:</strong> Attached & Available on Request | <strong>Phone:</strong> +91 XXXXXXXXXX
            </div>
          </div>
        `
      });

      isRealSmtpSent = true;
      messageId = info.messageId;
      deliveryStatus = 'Delivered via Real Gmail SMTP (In Sent & Inbox)';
    } catch (err) {
      console.error('[SMTP Send Error]:', err.message);
      smtpError = err.message;
      deliveryStatus = `SMTP Error (${err.message}). Ready via 1-Click Gmail Web`;
    }
  }

  const newLog = {
    id: `cold-${Date.now()}`,
    timestamp: new Date().toISOString(),
    formattedTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    formattedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    to: recipient,
    company: company || 'Company HR',
    role: role || 'Candidate Application',
    subject: mailSubject,
    body: mailBody,
    senderEmail: config.senderEmail,
    isRealSmtpSent,
    messageId,
    smtpError,
    status: deliveryStatus,
    gmailComposeUrl,
    needsAppPassword: !config.isConfigured,
    responseReceived: false
  };

  logs.unshift(newLog);
  writeJSON('cold_emails.json', logs);

  // Also log into agent_logs.json
  const agentLogs = readJSON('agent_logs.json', []);
  agentLogs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    message: isRealSmtpSent 
      ? `[Real Gmail SMTP Sent] Successfully emailed ${newLog.to} & cc'd ${config.senderEmail} for ${company} (${role})`
      : `[Gmail Web Ready] Pre-filled application for ${newLog.to} (${company}). Click 1-Click Gmail to send.`,
    type: isRealSmtpSent ? 'success' : 'info'
  });
  writeJSON('agent_logs.json', agentLogs);

  return {
    success: true,
    isRealSmtpSent,
    deliveryStatus,
    email: newLog,
    gmailComposeUrl: newLog.gmailComposeUrl,
    needsAppPassword: !config.isConfigured
  };
}

/**
 * Send a Test Verification Email
 */
async function sendTestEmail({ targetEmail }) {
  const config = getEmailDispatcherConfig();
  const recipient = targetEmail || config.senderEmail;

  if (!config.isConfigured) {
    return {
      success: false,
      error: 'Gmail App Password configure nahi hai. Kripya 16-character Google App Password enter karein.',
      gmailComposeUrl: buildGmailWebUrl({
        to: recipient,
        subject: 'Test Email from AI Job Agent',
        body: 'Hello Mehrab! This is a test email from your AI Job Search Agent.',
        cc: config.senderEmail
      })
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: config.senderEmail,
        pass: config.gmailAppPassword
      }
    });

    const info = await transporter.sendMail({
      from: `"${config.senderName}" <${config.senderEmail}>`,
      to: recipient,
      subject: `✅ Test Email: AI Job Search Agent Connected Successfully!`,
      text: `Hello ${config.senderName},\n\nYour AI Job Search Agent is now successfully connected to your real Gmail account (${config.senderEmail}).\n\nWhenever you command the agent to apply or email a company (e.g. "Flipkart ko mail kardo"), the email will be sent automatically from this address and will appear directly in your Gmail Sent folder!\n\nBest regards,\nAI Job Agent Suite`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
          <h2 style="color: #10b981; margin-top: 0;">🎉 AI Job Search Agent Connected to Gmail!</h2>
          <p style="color: #334155; font-size: 15px;">Hello <strong>${config.senderName}</strong>,</p>
          <p style="color: #475569; font-size: 14px; line-height: 1.6;">
            Aapka AI Job Agent aapke real Gmail account (<strong>${config.senderEmail}</strong>) se jud chuka hai.<br/>
            Ab jab bhi aap kahenge: <em>"Flipkart ko mail kardo"</em> ya <em>"Sabhi company mein apply kardo"</em>, email directly aapke Gmail se send hoga aur aapke <strong>Sent (भेजे गए)</strong> folder mein show hoga!
          </p>
          <div style="margin-top: 20px; padding: 12px; background: #e0f2fe; border-radius: 6px; color: #0369a1; font-size: 13px;">
            ✉️ Message ID: <code>${info.messageId}</code>
          </div>
        </div>
      `
    });

    return {
      success: true,
      messageId: info.messageId,
      recipient,
      message: `Test email successfully sent to ${recipient}! Kripya apna Gmail Inbox aur Sent folder check karein.`
    };
  } catch (err) {
    return {
      success: false,
      error: `Gmail SMTP Error: ${err.message}. Kripya check karein ki 16-character App Password sahi hai aur 2-Step Verification on hai.`
    };
  }
}

function getColdEmailLogs() {
  return readJSON('cold_emails.json', []);
}

module.exports = {
  buildGmailWebUrl,
  sendColdEmail,
  getColdEmailLogs,
  getEmailDispatcherConfig,
  updateEmailDispatcherConfig,
  sendTestEmail
};
