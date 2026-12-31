const axios = require('axios');
const { readJSON } = require('./storage');

function generateGoogleSheetsRows(jobs) {
  const headers = [
    'Company Name',
    'Role / Title',
    'Portal',
    'Location',
    'Salary',
    'Match Score',
    'Status',
    'Application Date',
    'Recruiter Update',
    'Job Link'
  ];

  const rows = jobs.map(j => [
    j.company || '',
    j.title || '',
    j.portal || '',
    j.location || '',
    j.salary || '',
    `${j.matchScore || 0}%`,
    (j.status || 'discovered').toUpperCase(),
    j.appliedAt ? new Date(j.appliedAt).toLocaleDateString('en-IN') : 'Not Applied',
    j.notes || (j.status === 'interview' ? 'Interview Scheduled' : ''),
    j.applyUrl || ''
  ]);

  return { headers, rows };
}

function convertToCSV(headers, rows) {
  const escapeCell = (cell) => {
    const str = String(cell || '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [];
  csvLines.push(headers.map(escapeCell).join(','));
  rows.forEach(row => {
    csvLines.push(row.map(escapeCell).join(','));
  });

  return csvLines.join('\n');
}

async function syncWithGoogleSheetWebhook(jobs) {
  const settings = readJSON('settings.json', {});
  const webhookUrl = settings.googleSheets?.sheetWebhookUrl;

  if (!webhookUrl || !webhookUrl.startsWith('http')) {
    return { synced: false, message: 'No Google Sheet webhook URL configured (CSV export is always available)' };
  }

  try {
    const { headers, rows } = generateGoogleSheetsRows(jobs);
    await axios.post(
      webhookUrl,
      {
        timestamp: new Date().toISOString(),
        totalJobs: jobs.length,
        headers,
        rows
      },
      { timeout: 8000 }
    );
    return { synced: true, message: 'Successfully synced to live Google Sheet!' };
  } catch (err) {
    console.warn('Google Sheet webhook sync failed:', err.message);
    return { synced: false, message: `Webhook error: ${err.message}` };
  }
}

module.exports = {
  generateGoogleSheetsRows,
  convertToCSV,
  syncWithGoogleSheetWebhook
};
