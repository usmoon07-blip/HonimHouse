const crypto = require('crypto');
const config = require('../config/default');
const User = require('../models/User');

/**
 * Telegram Mini App initData imzosini tekshiradi.
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
function verifyInitData(initData) {
  if (!initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secret = crypto.createHmac('sha256', 'WebAppData').update(config.botToken).digest();
  const calculated = crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');

  const a = Buffer.from(calculated, 'hex');
  const b = Buffer.from(hash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  const authDate = Number(params.get('auth_date'));
  if (!authDate || Date.now() / 1000 - authDate > config.initDataMaxAgeSec) return null;

  try {
    return JSON.parse(params.get('user'));
  } catch {
    return null;
  }
}

async function telegramAuth(req, res, next) {
  const initData = req.get('x-telegram-init-data');
  const tgUser = verifyInitData(initData);
  if (!tgUser || !tgUser.id) {
    return res.status(401).json({ error: 'Ilovani Telegram ichida oching' });
  }
  try {
    req.user = await User.upsertFromTelegram(tgUser);
    next();
  } catch (err) {
    next(err);
  }
}

function adminAuth(req, res, next) {
  const key = String(req.get('x-admin-key') || '');
  const expected = String(config.adminPassword);
  const a = crypto.createHash('sha256').update(key).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  if (!key || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Parol noto'g'ri" });
  }
  next();
}

module.exports = { telegramAuth, adminAuth, verifyInitData };
