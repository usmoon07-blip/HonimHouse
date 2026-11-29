/* Netlify uchun statik sayt: Mini App — ildizda, Admin Panel — /admin da */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'site');

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'miniapp', 'dist'), OUT, { recursive: true });
fs.cpSync(path.join(ROOT, 'admin', 'dist'), path.join(OUT, 'admin'), { recursive: true });
console.log('Sayt tayyor: site/');
