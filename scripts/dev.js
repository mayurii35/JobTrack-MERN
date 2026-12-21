const { spawn } = require('node:child_process');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');

const services = [
  {
    name: 'server',
    cwd: path.join(rootDir, 'server'),
    args: ['--watch', path.join('src', 'server.js')]
  },
  {
    name: 'client',
    cwd: path.join(rootDir, 'client'),
    args: [path.join('node_modules', 'vite', 'bin', 'vite.js')]
  }
];

const children = [];
let shuttingDown = false;

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
  process.exit(exitCode);
}

for (const svc of services) {
  const child = spawn(process.execPath, svc.args, {
    cwd: svc.cwd,
    stdio: 'inherit'
  });

  child.on('error', (err) => {
    console.error(`[${svc.name}] failed to start:`, err.message);
    shutdown(1);
  });

  child.on('exit', (code) => {
    if (!shuttingDown && code && code !== 0) {
      console.error(`[${svc.name}] exited with code ${code}`);
      shutdown(code);
    }
  });

  children.push(child);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
