const { exec, spawn } = require('child_process');
const fs = require('fs');
const { readJSON, writeJSON } = require('./storage');

function openUrlInOsBrowser(url) {
  if (!url) return;
  console.log(`[BrowserLauncher] Launching URL in OS browser: ${url}`);

  if (process.platform === 'win32') {
    // rundll32 url.dll,FileProtocolHandler handles full URLs with query parameters (&, ?, =) flawlessly
    exec(`rundll32 url.dll,FileProtocolHandler "${url}"`, (err1) => {
      if (err1) {
        console.warn('rundll32 failed, trying PowerShell Start-Process:', err1.message);
        exec(`powershell -NoProfile -Command "Start-Process '${url.replace(/'/g, "''")}'"`);
      }
    });
  } else if (process.platform === 'darwin') {
    exec(`open "${url}"`);
  } else {
    exec(`xdg-open "${url}"`);
  }
}

function launchPortalSearch({ portal = 'linkedin', query = 'Frontend Developer', location = 'Noida' }) {
  const logs = readJSON('agent_logs.json', []);
  const urls = [];

  const qEncoded = encodeURIComponent(query);
  const lEncoded = encodeURIComponent(location);

  const portalUrls = {
    linkedin: {
      portal: 'linkedin',
      name: 'LinkedIn Jobs',
      url: `https://www.linkedin.com/jobs/search/?keywords=${qEncoded}&location=${lEncoded}`
    },
    naukri: {
      portal: 'naukri',
      name: 'Naukri.com',
      url: `https://www.naukri.com/${query.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-jobs-in-${location.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
    },
    indeed: {
      portal: 'indeed',
      name: 'Indeed India',
      url: `https://in.indeed.com/jobs?q=${qEncoded}&l=${lEncoded}`
    },
    apna: {
      portal: 'apna',
      name: 'Apna Jobs',
      url: `https://apna.co/jobs?search=${qEncoded}&location=${lEncoded}`
    }
  };

  let primaryUrl = '';

  if (portal === 'all') {
    Object.values(portalUrls).forEach(item => {
      openUrlInOsBrowser(item.url);
      urls.push(item);
    });
    primaryUrl = portalUrls.linkedin.url;
  } else if (portalUrls[portal]) {
    const item = portalUrls[portal];
    openUrlInOsBrowser(item.url);
    urls.push(item);
    primaryUrl = item.url;
  } else {
    const item = portalUrls.linkedin;
    openUrlInOsBrowser(item.url);
    urls.push(item);
    primaryUrl = item.url;
  }

  // Log action
  const logEntry = {
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    message: `[Live Browser Command] Launched ${portal.toUpperCase()} in Chrome for '${query}' in '${location}'`,
    type: 'success'
  };
  logs.unshift(logEntry);
  writeJSON('agent_logs.json', logs);

  return {
    success: true,
    portal,
    url: primaryUrl,
    launchedPortals: urls,
    message: `Chrome opened for ${urls.map(u => u.name).join(', ')}!`
  };
}

module.exports = {
  launchPortalSearch,
  openUrlInOsBrowser
};
