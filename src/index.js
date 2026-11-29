const express = require('express');
const cors = require('cors');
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

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true, bot: Boolean(bot), owner: Boolean(config.bot.ownerId) }));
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
    return res.send(Buffer.from(file.data));
  } catch (err) {
    return next(err);
  }
};
app.get('/uploads/:id', sendUpload);

app.use((req, res) => res.status(404).json({ message: 'Topilmadi' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.code === 'P2025') return res.status(404).json({ message: "Ma'lumot topilmadi" });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Rasm hajmi 5 MB dan oshmasligi kerak' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: "Noto'g'ri JSON" });
  const status = err.status || 500;
  if (status >= 500) console.error('❌ Server xatosi:', err);
  return res.status(status).json({ message: status >= 500 ? 'Serverda xatolik yuz berdi' : err.message });
});

async function startBot() {
  if (!bot) return;
  registerBotRoutes(bot);
  try {
    await bot.init();
    await setupBotUi(bot);
    await bot.api.deleteWebhook({ drop_pending_updates: true });
    bot.start({
      drop_pending_updates: true,
      allowed_updates: ALLOWED_UPDATES,
      onStart: (info) => console.log(`🤖 Bot ishga tushdi: @${info.username}`),
    }).catch((err) => console.error("❌ Bot to'xtadi:", err.message));
  } catch (err) {
    console.error("❌ Botni ishga tushirib bo'lmadi. BOT_TOKEN va internetni tekshiring:", err.message);
  }
}

async function main() {
  await connectDatabase();
  await Product.seedIfEmpty();
  const server = app.listen(config.port, () => console.log(`🚀 API ishga tushdi: http://localhost:${config.port}`));
  await startBot();

  const shutdown = async () => {
    console.log("\n⏹️  To'xtatilmoqda...");
    server.close();
    if (bot && bot.isRunning()) await bot.stop();
    await disconnectDatabase();
    process.exit(0);
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('❌ Ishga tushirishda xatolik:', err.message);
  if (/DATABASE_URL|connect|P1001|P1000|P3009|does not exist/i.test(err.message)) {
    console.error("👉 DATABASE_URL to'g'riligini tekshiring va `npx prisma migrate deploy` ni bajaring.");
  }
  process.exit(1);
});
