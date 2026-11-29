const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const { webhookCallback } = require('grammy');
const config = require('./config/default');
const { connectDatabase, disconnectDatabase } = require('./database/connection');
const { bot } = require('./core/bot');
const Product = require('./models/Product');
const Upload = require('./models/Upload');
const { registerBotRoutes, setupBotUi, ALLOWED_UPDATES } = require('./routes/bot.routes');
const clientRoutes = require('./routes/client.routes');
const adminRoutes = require('./routes/admin.routes');

// BOT_TOKEN hech qachon log'larga tushmasin
const redact = (v) => (typeof v === 'string' ? v.replace(/bot\d+:[\w-]+/g, 'bot***').replace(/\d{6,}:[\w-]{30,}/g, '***') : v);
for (const level of ['log', 'warn', 'error']) {
  const original = console[level].bind(console);
  console[level] = (...args) => original(...args.map((a) => (a instanceof Error ? redact(a.stack || a.message) : redact(a))));
}

const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');
const useWebhook = Boolean(bot && config.publicUrl.startsWith('https://'));
const webhookPath = bot ? `/telegram/${sha256(config.bot.token).slice(0, 32)}` : null;
const webhookSecret = bot ? sha256(`${config.bot.token}:webhook`).slice(0, 48) : null;

if (bot) registerBotRoutes(bot);

const app = express();
// Netlify funksiyasi orqali kelgan so'rovlarda yo'l prefiksini olib tashlash
app.use((req, res, next) => {
  req.url = req.url.replace(/^\/\.netlify\/functions\/server/, '') || '/';
  next();
});
// serverless-http so'rov tanasini Buffer sifatida beradi — JSON'ni o'zimiz o'qiymiz
app.use((req, res, next) => {
  if (!Buffer.isBuffer(req.body)) return next();
  const type = String(req.headers['content-type'] || '');
  if (type.includes('application/json')) {
    try {
      req.body = JSON.parse(req.body.toString('utf8') || '{}');
    } catch {
      return res.status(400).json({ message: "Noto'g'ri JSON" });
    }
  } else if (!type.includes('multipart/form-data')) {
    req.body = undefined;
  }
  return next();
});
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(cors());

// Telegram webhook (serverda) — boshqa yo'llardan oldin
if (useWebhook) {
  app.post(webhookPath, express.json(), webhookCallback(bot, 'express', { secretToken: webhookSecret, timeoutMilliseconds: 9000, onTimeout: 'return' }));
}

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true, bot: Boolean(bot), owner: Boolean(config.bot.ownerId), mode: useWebhook ? 'webhook' : 'polling' }));
app.use('/api/admin', adminRoutes);
app.use('/api', clientRoutes);
app.use('/api', (req, res) => res.status(404).json({ message: "Bunday yo'l topilmadi" }));

// Yuklangan rasmlar (bazadan)
const sendUpload = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!/^[a-z0-9]{20,40}$/i.test(id)) return next();
    const file = await Upload.findById(id);
    if (!file) return next();
    res.set('Content-Type', file.mimeType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.set('Netlify-CDN-Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(Buffer.from(file.data));
  } catch (err) {
    return next(err);
  }
};
app.get('/uploads/:id', sendUpload);

// Qurilgan Admin Panel (/admin) va Mini App (/) — serverda bitta manzildan beriladi
const noCache = (res, filePath) => {
  if (/sw\.js$|manifest\.webmanifest$|index\.html$/.test(filePath)) res.setHeader('Cache-Control', 'no-cache');
  else if (filePath.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  if (filePath.endsWith('.webmanifest')) res.setHeader('Content-Type', 'application/manifest+json');
};
if (fs.existsSync(path.join(config.adminDist, 'index.html'))) {
  app.use('/admin', express.static(config.adminDist, { index: false, setHeaders: noCache }));
  app.get(/^\/admin(\/.*)?$/, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(config.adminDist, 'index.html'));
  });
}
if (fs.existsSync(path.join(config.miniappDist, 'index.html'))) {
  app.use(express.static(config.miniappDist, { index: false, setHeaders: noCache }));
  app.get(/^\/(?!api\/|uploads\/|telegram\/).*/, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(config.miniappDist, 'index.html'));
  });
}

app.use((req, res) => res.status(404).json({ message: 'Topilmadi' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.code === 'P2025') return res.status(404).json({ message: "Ma'lumot topilmadi" });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Rasm hajmi 5 MB dan oshmasligi kerak' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: "Noto'g'ri JSON" });
  const status = err.status || 500;
  if (status >= 500) console.error('Server xatosi:', err);
  return res.status(status).json({ message: status >= 500 ? 'Serverda xatolik yuz berdi' : err.message });
});

async function startBot() {
  if (!bot) return;
  try {
    await bot.init();
    await setupBotUi(bot);
    if (useWebhook) {
      await bot.api.setWebhook(`${config.publicUrl}${webhookPath}`, {
        secret_token: webhookSecret,
        drop_pending_updates: true,
        allowed_updates: ALLOWED_UPDATES,
      });
      console.log(`Bot webhook rejimida ishlayapti: @${bot.botInfo.username}`);
    } else {
      await bot.api.deleteWebhook({ drop_pending_updates: true });
      bot.start({
        drop_pending_updates: true,
        allowed_updates: ALLOWED_UPDATES,
        onStart: (info) => console.log(`Bot ishga tushdi (polling): @${info.username}`),
      }).catch((err) => console.error("Bot to'xtadi:", err.message));
    }
  } catch (err) {
    console.error("Botni ishga tushirib bo'lmadi. BOT_TOKEN va internetni tekshiring:", err.message);
  }
}

/* Uyg'oq tutish: bepul Render 15 daqiqa so'rov bo'lmasa uxlaydi. Server o'z ommaviy manziliga
   har 10 daqiqada so'rov yuboradi. /api/health bazaga murojaat qilmaydi. */
function keepAwake() {
  if (!process.env.RENDER || !config.publicUrl.startsWith('https://')) return;
  const url = `${config.publicUrl}/api/health?keepalive=1`;
  const ping = () => fetch(url, { signal: AbortSignal.timeout(30000) }).catch((err) => console.warn('Keep-alive:', err.message));
  setInterval(ping, 10 * 60 * 1000).unref();
  console.log('Keep-alive yoqildi (har 10 daqiqada).');
}

async function main() {
  await connectDatabase();
  await Product.seedIfEmpty();
  const server = app.listen(config.port, () => console.log(`API ishga tushdi: http://localhost:${config.port}`));
  await startBot();
  keepAwake();

  const shutdown = async () => {
    console.log("\nTo'xtatilmoqda...");
    server.close();
    if (bot && !useWebhook && bot.isRunning()) await bot.stop();
    await disconnectDatabase();
    process.exit(0);
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

module.exports = { app, webhookPath, webhookSecret };

if (require.main === module) main().catch((err) => {
  console.error('Ishga tushirishda xatolik:', err.message);
  if (/DATABASE_URL|connect|P1001|P1000|P3009|does not exist/i.test(err.message)) {
    console.error("DATABASE_URL to'g'riligini tekshiring va `npx prisma migrate deploy` ni bajaring.");
  }
  process.exit(1);
});
