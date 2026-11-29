/* Bitta buyruq bilan hammasini ishga tushiradi:
   1) kerak bo'lsa paketlarni o'rnatadi
   2) bazani tayyorlaydi (migratsiya + seed)
   3) tunnel (ngrok yoki ro'yxatdan o'tishsiz Cloudflare) ishga tushirib, https manzilini .env dagi WEBAPP_URL ga yozadi
   4) API + Bot, Mini App va Admin Panel'ni ishga tushiradi */
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.join(__dirname, '..');
const ENV_PATH = path.join(ROOT, '.env');
const isWin = process.platform === 'win32';
const npm = isWin ? 'npm.cmd' : 'npm';

const log = (msg) => console.log(`\n» ${msg}`);

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit', shell: isWin, ...opts });
  if (r.status !== 0) {
    console.error(`\nXatolik: ${cmd} ${args.join(' ')}`);
    process.exit(1);
  }
}

function ensureEnv() {
  if (!fs.existsSync(ENV_PATH)) {
    console.error(".env fayli topilmadi. Uni loyiha papkasiga qo'ying.");
    process.exit(1);
  }
}

function readEnvValue(key) {
  const m = fs.readFileSync(ENV_PATH, 'utf8').match(new RegExp(`^${key}=(.*)$`, 'm'));
  return m ? m[1].trim().replace(/^["']|["']$/g, '') : '';
}

function setEnvValue(key, value) {
  let text = fs.readFileSync(ENV_PATH, 'utf8');
  const line = `${key}="${value}"`;
  const re = new RegExp(`^${key}=.*$`, 'm');
  text = re.test(text) ? text.replace(re, line) : `${text.trimEnd()}\n${line}\n`;
  fs.writeFileSync(ENV_PATH, text);
}

function installIfNeeded() {
  const parts = [
    ['.', 'node_modules'],
    ['miniapp', 'miniapp/node_modules'],
    ['admin', 'admin/node_modules'],
  ];
  for (const [dir, nm] of parts) {
    if (!fs.existsSync(path.join(ROOT, nm))) {
      log(`Paketlar o'rnatilmoqda (${dir})... Bu bir necha daqiqa olishi mumkin.`);
      run(npm, dir === '.' ? ['install'] : ['--prefix', dir, 'install']);
    }
  }
}

function getNgrokUrl() {
  return new Promise((resolve) => {
    http.get('http://127.0.0.1:4040/api/tunnels', (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => {
        try {
          const t = JSON.parse(body).tunnels.find((x) => x.public_url.startsWith('https://'));
          resolve(t ? t.public_url : null);
        } catch {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
}

/** ngrok (tokeni bo'lsa). NGROK_DOMAIN — bepul doimiy domen: manzil har safar bir xil bo'ladi */
async function startNgrok() {
  const token = readEnvValue('NGROK_AUTHTOKEN');
  if (!token) return null;
  const domain = readEnvValue('NGROK_DOMAIN').replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const ngrok = require('@ngrok/ngrok');
  const open = async (opts) => (await ngrok.forward({ addr: 5173, authtoken: token, ...opts })).url();
  log('ngrok tunnel ishga tushirilmoqda...');
  try {
    if (domain) return await open({ domain });
  } catch (err) {
    console.warn(`\nngrok domeni (${domain}) ishlamadi: ${err.message}. Domensiz urinib ko'ramiz...`);
  }
  try {
    const url = await open({});
    // Bepul akkauntning doimiy domeni: keyingi safarlar uchun eslab qolamiz
    setEnvValue('NGROK_DOMAIN', url.replace(/^https?:\/\//, ''));
    return url;
  } catch (err) {
    console.warn(`\nngrok ishlamadi: ${err.message}`);
    return null;
  }
}

function botFatherHint(url) {
  const text = [
    'MINI APP MANZILI',
    '================',
    url,
    '',
    "Chatlar ro'yxatida «Open» tugmasi chiqishi uchun (bir marta):",
    '1) https://t.me/BotFather ni oching',
    '2) /mybots -> @honim_house_bot -> Bot Settings -> Configure Mini App -> Enable Mini App',
    `3) Manzil so'ralganda shuni yuboring: ${url}`,
    '',
  ].join('\r\n');
  try { fs.writeFileSync(path.join(ROOT, 'MINI-APP-MANZILI.txt'), text); } catch { /* */ }
  console.log(`\n${'='.repeat(60)}\n${text.replace(/\r/g, '')}${'='.repeat(60)}`);
}

/** Cloudflare quick tunnel: ro'yxatdan o'tish va token kerak emas */
async function startCloudflare() {
  try {
    const cf = require('cloudflared');
    if (!fs.existsSync(cf.bin)) {
      log("Cloudflare tunnel dasturi yuklab olinmoqda (bir marta)...");
      await cf.install(cf.bin);
    }
    log('Cloudflare tunnel ishga tushirilmoqda...');
    const t = cf.Tunnel.quick('http://localhost:5173');
    process.on('exit', () => t.stop());
    const url = await new Promise((resolve, reject) => {
      t.once('url', resolve);
      t.once('error', reject);
      setTimeout(() => reject(new Error('30 soniyada manzil olinmadi')), 30000);
    });
    await new Promise((resolve) => {
      t.once('connected', resolve);
      setTimeout(resolve, 15000);
    });
    return url;
  } catch (err) {
    console.warn(`\nCloudflare tunnelini ishga tushirib bo'lmadi: ${err.message}`);
    return null;
  }
}

async function startTunnel() {
  const url = (await startNgrok()) || (await startCloudflare());
  if (!url) {
    console.warn("\nMini App uchun https manzil olinmadi. Admin Panel ishlaydi, lekin Telegram'da Mini App ochilmaydi.");
    return null;
  }
  setEnvValue('WEBAPP_URL', url);
  log(`Mini App manzili .env ga yozildi: ${url}`);
  botFatherHint(url);
  return url;
}

async function main() {
  ensureEnv();
  installIfNeeded();

  log("Baza tayyorlanmoqda (migratsiya + boshlang'ich taomlar)...");
  run(npm, ['run', 'db:migrate']);
  run(npm, ['run', 'db:seed']);

  const url = await startTunnel();

  log('Hammasi ishga tushirilmoqda...');
  console.log('   • Admin Panel:  http://localhost:5174');
  console.log('   • Mini App:     http://localhost:5173');
  if (url) console.log("   • Telegram: https://t.me/honim_house_bot → /start → «Open»");
  console.log("   To'xtatish uchun: Ctrl + C\n");

  const dev = spawn(npm, ['run', 'dev'], { cwd: ROOT, stdio: 'inherit', shell: isWin });
  dev.on('exit', (code) => process.exit(code || 0));
}

main();
