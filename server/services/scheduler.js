const cron = require('node-cron');
const { scanAndDiscoverJobs } = require('./jobScraper');
const { readJSON, writeJSON } = require('./storage');

let scheduledTask = null;
let isScanning = false;
let lastScanTime = null;

function initScheduler() {
  const settings = readJSON('settings.json', {});
  const interval = settings.scheduler?.intervalMinutes || 60;

  if (scheduledTask) {
    scheduledTask.stop();
  }

  // Cron pattern: every N minutes
  const cronExpression = interval >= 60 ? `0 */${Math.floor(interval / 60)} * * *` : `*/${interval} * * * *`;

  if (settings.scheduler?.enabled) {
    scheduledTask = cron.schedule(cronExpression, async () => {
      console.log(`[Scheduler] Triggering automated job discovery routine...`);
      await executeScan('Automated Scheduled Scan');
    });
    console.log(`[Scheduler] Active with expression: ${cronExpression}`);
  }

  // Run on startup if configured
  if (settings.scheduler?.autoScanOnStart) {
    setTimeout(() => {
      executeScan('Startup Auto Scan');
    }, 2000);
  }
}

async function executeScan(triggerSource = 'Manual') {
  if (isScanning) {
    return { status: 'already_running', message: 'Agent scan is already in progress' };
  }

  isScanning = true;
  lastScanTime = new Date().toISOString();

  try {
    const result = await scanAndDiscoverJobs();
    isScanning = false;
    return { status: 'success', triggerSource, result };
  } catch (err) {
    isScanning = false;
    console.error('Scan error:', err);
    return { status: 'error', error: err.message };
  }
}

function getAgentStatus() {
  const settings = readJSON('settings.json', {});
  const jobs = readJSON('jobs.json', []);
  const logs = readJSON('agent_logs.json', []);

  const total = jobs.length;
  const shortlisted = jobs.filter(j => j.status === 'shortlisted').length;
  const applied = jobs.filter(j => j.status === 'applied').length;
  const interviews = jobs.filter(j => j.status === 'interview').length;

  return {
    isScanning,
    lastScanTime,
    schedulerEnabled: !!settings.scheduler?.enabled,
    intervalMinutes: settings.scheduler?.intervalMinutes || 60,
    stats: {
      total,
      shortlisted,
      applied,
      interviews
    },
    latestLogs: logs.slice(0, 20)
  };
}

module.exports = {
  initScheduler,
  executeScan,
  getAgentStatus
};
