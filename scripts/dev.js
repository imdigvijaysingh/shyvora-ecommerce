const path = require('path');
const { spawn } = require('child_process');

const rootDir = path.resolve(__dirname, '..');

if (process.env.RENDER || process.env.NODE_ENV === 'production') {
  console.log(
    'Production/Render environment detected; starting backend server with built frontend...'
  );
  const server = spawn(
    process.execPath,
    [path.join(rootDir, 'backend', 'server.js')],
    {
      cwd: rootDir,
      stdio: 'inherit',
      env: process.env,
    }
  );
  server.on('exit', (code) => process.exit(code ?? 0));
} else {
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const localDev = spawn(npmCmd, ['run', 'dev:local'], {
    cwd: rootDir,
    stdio: 'inherit',
    env: process.env,
    shell: process.platform === 'win32',
  });
  localDev.on('exit', (code) => process.exit(code ?? 0));
}
