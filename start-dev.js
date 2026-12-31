const { spawn } = require('child_process');
const path = require('path');

console.log('\x1b[36m%s\x1b[0m', '=======================================================');
console.log('\x1b[32m%s\x1b[0m', '🚀 Launching AI Job Search & WhatsApp Agent Environment');
console.log('\x1b[36m%s\x1b[0m', '=======================================================');

// Start backend server
const server = spawn('node', ['server.js'], {
  cwd: path.join(__dirname, 'server'),
  stdio: 'inherit',
  shell: true
});

// Start client Vite dev server
const client = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'client'),
  stdio: 'inherit',
  shell: true
});

// Automatically open browser after 2.5s
setTimeout(() => {
  const { exec } = require('child_process');
  exec('start http://localhost:5173');
}, 2500);

function cleanup() {
  console.log('\nStopping all services...');
  server.kill();
  client.kill();
  process.exit();
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
