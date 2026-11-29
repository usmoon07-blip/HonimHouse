/* Menyu variantlari: 1 dona, bir martalik idishda (porsiya), laganda (porsiya) */
const { t } = require('./i18n');

const VARIANTS = ['piece', 'box', 'tray'];
const TZ = 'Asia/Tashkent';

function variantPrice(product, variant) {
  if (variant === 'piece') return product.newPrice;
  if (variant === 'box') return product.boxPrice;
  if (variant === 'tray') return product.trayPrice;
  return null;
}

function variantPieces(product, variant) {
  return variant === 'piece' ? 1 : product.portionSize;
}

/** Buyurtma qatoridagi variant nomi: "Laganda (10 dona)" */
function variantLabel(item, lang = 'uz') {
  if (!item.variant) return '';
  return t(lang, `v_${item.variant}`, { n: item.pieces });
}

/** Toshkent vaqti bo'yicha soat:daqiqa (daqiqalarda) */
function tashkentMinutes(date) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const h = Number(parts.find((p) => p.type === 'hour').value);
  const m = Number(parts.find((p) => p.type === 'minute').value);
  return h * 60 + m;
}

const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

function formatDelivery(date, lang = 'uz') {
  if (!date) return '—';
  const locale = { uz: 'ru-RU', ru: 'ru-RU', en: 'en-GB' }[lang] || 'ru-RU';
  return new Date(date).toLocaleString(locale, {
    timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  });
}

module.exports = { VARIANTS, variantPrice, variantPieces, variantLabel, tashkentMinutes, toMinutes, formatDelivery };
