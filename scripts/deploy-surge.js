const { spawn } = require('child_process');
const path = require('path');

const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const outDir = path.join(__dirname, '../frontend/out');

console.log('Deploying static site to Surge.sh...');
const child = spawn(npxCmd, ['surge', outDir, 'campus-lost-id-app.surge.sh'], {
  stdio: ['pipe', 'pipe', 'pipe']
});

let output = '';

child.stdout.on('data', (data) => {
  const str = data.toString();
  output += str;
  console.log(str);

  if (str.includes('email:')) {
    child.stdin.write('campus-lost-id-project2026@gmail.com\n');
  }
  if (str.includes('password:')) {
    child.stdin.write('CampusLostIDPassword123!\n');
  }
});

child.stderr.on('data', (data) => {
  console.error(data.toString());
});

child.on('close', (code) => {
  console.log(`Surge deploy process exited with code ${code}`);
});
