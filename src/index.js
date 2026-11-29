const express = require('express');
const cors = require('cors');
const config = require('./config/default');
const bot = require('./core/bot');
const { prisma, connectDatabase } = require('./database/connection');
const Product = require('./models/Product');
const registerBotRoutes = require('./routes/bot.routes');
const clientRoutes = require('./routes/client.routes');
const adminRoutes = require('./routes/admin.routes');
const botController = require('./controllers/botController');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/admin', adminRoutes);
app.use('/api', clientRoutes);

app.use((req, res) => res.status(404).json({ error: 'Topilmadi' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.code === 'P2025') return res.status(404).json({ error: 'Topilmadi' });
  console.error('❌ Server xatosi:', err);
  res.status(500).json({ error: 'Serverda xatolik yuz berdi' });
});

async function main() {
  await connectDatabase();
  await Product.seedIfEmpty();

  app.listen(config.port, () => {
    console.log(`🚀 API ishga tushdi: http://localhost:${config.port}`);
  });

  registerBotRoutes(bot);
  await botController.setupMenuButton();
  bot.start({
    drop_pending_updates: true,
    onStart: (info) => console.log(`🤖 Bot ishga tushdi: @${info.username}`),
  }).catch((err) => {
    console.error('❌ Botni ishga tushirib bo\'lmadi (BOT_TOKEN ni tekshiring):', err.message);
  });
}

async function shutdown() {
  console.log('\n⏹️  To\'xtatilmoqda...');
  await bot.stop().catch(() => {});
  await prisma.$disconnect();
  process.exit(0);
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

main().catch((err) => {
  console.error('❌ Ishga tushirishda xatolik:', err);
  process.exit(1);
});
