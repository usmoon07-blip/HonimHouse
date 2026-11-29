const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/default');
const User = require('../models/User');
const { normalizeLang, LANGS, t } = require('../utils/i18n');

/** So'rov tili: X-Lang sarlavhasi yoki foydalanuvchi tanlagan til */
function requestLang(req) {
  const h = req.get('X-Lang');
  if (h && LANGS.includes(h)) return h;
  return req.user?.language || normalizeLang(req.get('Accept-Language'));
}

/** Telegram Mini App initData imzosini tekshiradi */
function verifyInitData(initData, botToken = config.bot.token) {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const calculated = crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');

  const a = Buffer.from(calculated, 'hex');
  const b = Buffer.from(hash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  const authDate = Number(params.get('auth_date'));
  if (!authDate || Date.now() / 1000 - authDate > config.initDataMaxAgeSec) return null;

  try {
    const user = JSON.parse(params.get('user') || 'null');
    return user && user.id ? user : null;
  } catch {
    return null;
  }
}

/** Mini App so'rovlari: Telegram foydalanuvchisini aniqlaydi va bazaga yozadi */
async function telegramAuth(req, res, next) {
  try {
    const tgUser = verifyInitData(req.get('X-Telegram-Init-Data') || '');
    if (!tgUser) return res.status(401).json({ message: t(requestLang(req), 'err.openInTelegram') });
    req.tgUser = tgUser;
    req.user = await User.upsertFromTelegram(tgUser);
    req.lang = requestLang(req);
    return next();
  } catch (err) {
    return next(err);
  }
}

function signAdminToken() {
  return jwt.sign({ role: 'admin' }, config.admin.jwtSecret, { expiresIn: config.admin.tokenTtl });
}

function adminAuth(req, res, next) {
  const header = req.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Avtorizatsiya talab qilinadi' });
  try {
    req.admin = jwt.verify(token, config.admin.jwtSecret);
    return next();
  } catch {
    return res.status(401).json({ message: 'Sessiya tugagan. Qaytadan kiring.' });
  }
}

// Parol ko'p marta noto'g'ri kiritilsa, IP vaqtincha bloklanadi
const loginAttempts = new Map();

function loginGuard(req, res, next) {
  const key = req.ip;
  const entry = loginAttempts.get(key);
  if (entry?.lockedUntil && entry.lockedUntil > Date.now()) {
    const minutes = Math.ceil((entry.lockedUntil - Date.now()) / 60000);
    return res.status(429).json({ message: `Parol ko'p marta noto'g'ri kiritildi. ${minutes} daqiqadan keyin urinib ko'ring.` });
  }
  req.loginFailed = () => {
    const e = loginAttempts.get(key) || { fails: 0 };
    e.fails += 1;
    if (e.fails >= config.admin.maxLoginAttempts) {
      e.lockedUntil = Date.now() + config.admin.lockMinutes * 60 * 1000;
      e.fails = 0;
    }
    loginAttempts.set(key, e);
  };
  req.loginSucceeded = () => loginAttempts.delete(key);
  return next();
}

/** Zod sxemasi bo'yicha req.body ni tekshiradi */
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const first = result.error.issues[0];
      const lang = req.lang || requestLang(req);
      const msg = first?.message?.startsWith('err.') ? t(lang, first.message) : first?.message || t(lang, 'err.invalid');
      return res.status(400).json({ message: msg, field: first?.path?.join('.') });
    }
    req.body = result.data;
    return next();
  };
}

/** :id parametrini butun songa aylantiradi */
function idParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: "Noto'g'ri ID" });
  req.id = id;
  return next();
}

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

module.exports = {
  requestLang, verifyInitData, telegramAuth, adminAuth, loginGuard, validate, idParam, signAdminToken, safeEqual,
};
