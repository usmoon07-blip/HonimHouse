const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

function required(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`❌ .env faylida ${name} topilmadi!`);
    process.exit(1);
  }
  return value;
}

module.exports = {
  port: Number(process.env.PORT) || 4000,
  databaseUrl: required('DATABASE_URL'),
  botToken: required('BOT_TOKEN'),
  webAppUrl: (process.env.WEBAPP_URL || '').trim().replace(/\/+$/, ''),
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
  colaPrice: 5000,
  initDataMaxAgeSec: 60 * 60 * 24,
};
