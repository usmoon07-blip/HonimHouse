/* Yandex havolalari (YaTT/tokensiz): Yandex Go «Dostavka», Yandex Maps, Navigator */
const { money } = require('./format');
const { variantLabel, formatDelivery } = require('./menu');

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fix = (n) => Number(n).toFixed(6);
const hasCoords = (o) => isNum(o?.latitude) && isNum(o?.longitude);

/** Yandex Go — «Dostavka» bo'limi: «Qayerga» = mijoz nuqtasi («Qayerdan»ni buyurtmachi tanlaydi) */
function yandexGoUrl(o) {
  if (!hasCoords(o)) return null;
  const p = new URLSearchParams();
  p.set('end-lat', fix(o.latitude));
  p.set('end-lon', fix(o.longitude));
  p.set('vertical', 'delivery');
  p.set('ref', 'honimhouse');
  p.set('appmetrica_tracking_id', '1178268795219780156');
  return `https://3.redirect.appmetrica.yandex.com/route?${p}`;
}

function yandexMapsUrl(o) {
  if (hasCoords(o)) return `https://yandex.uz/maps/?rtext=~${fix(o.latitude)},${fix(o.longitude)}&rtt=auto&z=16`;
  const text = String(o?.location || '').split(' | ').find((p) => !p.startsWith('http'));
  return text ? `https://yandex.uz/maps/?text=${encodeURIComponent(text)}` : null;
}

/** Kuryer uchun izoh (Yandex Go'dagi «Kuryerga izoh» maydoniga) */
function courierNote(o) {
  const address = String(o.location || '').split(' | ').filter((p) => !p.startsWith('http')).join(', ');
  const details = [o.entrance && `podyezd ${o.entrance}`, o.floor && `qavat ${o.floor}`, o.apartment && `xonadon ${o.apartment}`, o.doorCode && `domofon ${o.doorCode}`].filter(Boolean).join(', ');
  const items = (Array.isArray(o.items) ? o.items : []).map((i) => `${i.name}${i.variant ? ` (${variantLabel(i)})` : ''} × ${i.quantity}`).join('; ');
  return [
    `Honim House — buyurtma #${o.id}`,
    `Mijoz: ${o.customerName}, ${o.phone}`,
    address && `Manzil: ${address}`,
    details,
    o.deliveryAt && `Vaqt: ${formatDelivery(o.deliveryAt)}`,
    items,
    o.paymentMethod === 'card' ? "To'langan (karta)" : `Naqd olinadi: ${money(o.total)}`,
  ].filter(Boolean).join('\n');
}

module.exports = { yandexGoUrl, yandexMapsUrl, courierNote, hasCoords };
