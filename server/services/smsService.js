const axios = require('axios');
const { readJSON } = require('./storage');

async function sendSmsMessage({ phone = 'XXXXXXXXXX', message }) {
  const settings = readJSON('settings.json', {});
  const cleanPhone = phone.replace(/[^0-9]/g, '').slice(-10); // 10 digit Indian number

  const fast2smsKey = settings.sms?.fast2smsApiKey;

  if (fast2smsKey) {
    try {
      const response = await axios.post(
        'https://www.fast2sms.com/dev/bulkV2',
        {
          route: 'q',
          message: message || 'AutoJob AI Alert: Job application submitted!',
          language: 'english',
          flash: 0,
          numbers: cleanPhone
        },
        {
          headers: {
            authorization: fast2smsKey,
            'Content-Type': 'application/json'
          },
          timeout: 8000
        }
      );
      return { success: true, provider: 'Fast2SMS', data: response.data };
    } catch (err) {
      console.warn('Fast2SMS error:', err.response?.data || err.message);
      return { success: false, error: err.message };
    }
  }

  return { 
    success: false, 
    message: 'Fast2SMS API key not configured. Get free key at https://www.fast2sms.com' 
  };
}

module.exports = {
  sendSmsMessage
};
