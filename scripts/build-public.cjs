const fs = require('fs');
const path = require('path');

const root = process.cwd();
const publicDir = path.join(root, 'public');

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

const filesToCopy = [
  'index.html',
  '.htaccess',
  'logo-sulteng.png',
  'server.cjs',
  'assets'
];

for (const item of filesToCopy) {
  const src = path.join(root, item);
  const dest = path.join(publicDir, item);

  if (!fs.existsSync(src)) {
    continue;
  }

  if (fs.statSync(src).isDirectory()) {
    fs.cpSync(src, dest, { recursive: true });
  } else {
    fs.copyFileSync(src, dest);
  }
}

console.log('Public build output prepared at public/');
