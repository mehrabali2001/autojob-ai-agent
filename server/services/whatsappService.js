const axios = require('axios');
const { readJSON, writeJSON } = require('./storage');

function logNotification(notification) {
  const notifications = readJSON('notifications.json', []);
  const newEntry = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    timestamp: new Date().toISOString(),
    formattedTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    formattedDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    ...notification
  };
  notifications.unshift(newEntry);
  if (notifications.length > 100) notifications.pop();
  writeJSON('notifications.json', notifications);
  return newEntry;
}

async function sendWhatsAppMessage({ type, company, role, location, status, update, action, customMessage }) {
  const settings = readJSON('settings.json', {});
  const profile = readJSON('profile.json', {});
  const rawPhone = settings.whatsapp?.targetPhone || profile.whatsappNumber || 'XXXXXXXXXX';
  const cleanPhone = rawPhone.replace(/[^0-9]/g, '');
  const finalPhone = cleanPhone.startsWith('91') && cleanPhone.length > 10 ? cleanPhone : (cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone);
  
  const currentDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  let textBody = '';

  if (type === 'APPLICATION_SUBMITTED') {
    textBody = `*Job Agent — WhatsApp*\n✅ *Application Submitted*\n*Candidate:* Mehrab Ali\n*Company:* ${company}\n*Role:* ${role}\n*Location:* ${location || 'Noida / Delhi NCR'}\n*Status:* ${status || 'Applied'}\n*Date:* ${currentDate}`;
  } else if (type === 'RECRUITER_RESPONSE') {
    textBody = `*Job Agent — WhatsApp*\n📩 *Recruiter Response Received*\n*Candidate:* Mehrab Ali\n*Company:* ${company}\n*Update:* ${update || 'Interview invitation received'}\n*Action:* ${action || 'Please check email candidate@example.com for interview details.'}\n*Date:* ${currentDate}`;
  } else if (type === 'SHORTLIST_ALERT') {
    textBody = `*Job Agent — WhatsApp*\n⭐ *New Job Shortlisted*\n*Candidate:* Mehrab Ali\n*Company:* ${company}\n*Role:* ${role}\n*Match Score:* ${update || '85%'}\n*Action:* Open dashboard to review & approve application.`;
  } else {
    textBody = customMessage || `Job Agent Update for Mehrab Ali: ${company} - ${role}`;
  }

  // Generate 1-click WhatsApp deep-link
  const waMeUrl = `https://wa.me/${finalPhone}?text=${encodeURIComponent(textBody)}`;

  const notificationEntry = {
    type,
    company,
    role,
    recipient: `+${finalPhone}`,
    textBody,
    waMeUrl,
    status: 'Sent',
    provider: settings.whatsapp?.provider || 'simulator'
  };

  // Option 1: CallMeBot API (Free personal WhatsApp delivery for phone XXXXXXXXXX)
  const callmebotApiKey = settings.whatsapp?.callmebot?.apiKey;
  if (callmebotApiKey) {
    try {
      const callmebotPhone = settings.whatsapp?.callmebot?.phone || finalPhone;
      await axios.get(
        `https://api.callmebot.com/whatsapp.php?phone=${callmebotPhone}&text=${encodeURIComponent(textBody)}&apikey=${callmebotApiKey}`,
        { timeout: 8000 }
      );
      notificationEntry.status = 'Delivered to Phone (CallMeBot API)';
    } catch (err) {
      console.warn('CallMeBot WhatsApp error:', err.message);
    }
  }

  // Option 2: Meta WhatsApp Business Cloud API
  else if (settings.whatsapp?.provider === 'meta' && settings.whatsapp?.metaCloudApi?.accessToken && settings.whatsapp?.metaCloudApi?.phoneNumberId) {
    try {
      const { phoneNumberId, accessToken } = settings.whatsapp.metaCloudApi;
      await axios.post(
        `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: finalPhone,
          type: 'text',
          text: { body: textBody }
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          timeout: 8000
        }
      );
      notificationEntry.status = 'Delivered (Meta Cloud API)';
    } catch (err) {
      console.warn('Meta WhatsApp API error:', err.response?.data || err.message);
      notificationEntry.status = 'Error (Fallback to Simulator)';
      notificationEntry.error = err.message;
    }
  }

  // Option 3: Twilio WhatsApp
  else if (settings.whatsapp?.provider === 'twilio' && settings.whatsapp?.twilio?.accountSid && settings.whatsapp?.twilio?.authToken) {
    try {
      const { accountSid, authToken, fromNumber } = settings.whatsapp.twilio;
      const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
      const params = new URLSearchParams();
      params.append('From', fromNumber || 'whatsapp:+14155238886');
      params.append('To', `whatsapp:+${finalPhone}`);
      params.append('Body', textBody);

      await axios.post(
        `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
        params.toString(),
        {
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          timeout: 8000
        }
      );
      notificationEntry.status = 'Delivered (Twilio API)';
    } catch (err) {
      console.warn('Twilio WhatsApp API error:', err.response?.data || err.message);
      notificationEntry.status = 'Error (Fallback to Simulator)';
      notificationEntry.error = err.message;
    }
  }

  // Option 4: Custom Webhook (n8n / Make / Zapier)
  else if (settings.whatsapp?.provider === 'webhook' && settings.whatsapp?.webhookUrl) {
    try {
      await axios.post(
        settings.whatsapp.webhookUrl,
        {
          phone: `+${finalPhone}`,
          message: textBody,
          data: { company, role, type, location, candidate: 'Mehrab Ali' }
        },
        { timeout: 8000 }
      );
      notificationEntry.status = 'Delivered (Custom Webhook)';
    } catch (err) {
      console.warn('Custom Webhook error:', err.message);
      notificationEntry.status = 'Error (Fallback to Simulator)';
    }
  } else {
    notificationEntry.status = 'Simulated Live on Dashboard';
  }

  const saved = logNotification(notificationEntry);
  return saved;
}

module.exports = {
  sendWhatsAppMessage,
  logNotification
};
