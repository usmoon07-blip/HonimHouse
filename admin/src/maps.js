/* Yandex havolalari (YaTT/tokensiz): Yandex Go «Dostavka», Maps, Navigator */
import { money } from './api';

const hasCoords = (o) => o?.latitude != null && o?.longitude != null;
const fix = (n) => Number(n).toFixed(6);
const VARIANT = { piece: '1 dona', box: 'idishda', tray: 'laganda' };

export { hasCoords };

/** Yandex Go — «Dostavka»: «Qayerga» = mijoz nuqtasi («Qayerdan»ni o'zingiz tanlaysiz) */
export function yandexGo(o) {
  if (!hasCoords(o)) return null;
  const p = new URLSearchParams();
  p.set('end-lat', fix(o.latitude));
  p.set('end-lon', fix(o.longitude));
  p.set('vertical', 'delivery');
  p.set('ref', 'honimhouse');
  p.set('appmetrica_tracking_id', '1178268795219780156');
  return `https://3.redirect.appmetrica.yandex.com/route?${p}`;
}

export const yandexMaps = (o) => (hasCoords(o)
  ? `https://yandex.uz/maps/?rtext=~${fix(o.latitude)},${fix(o.longitude)}&rtt=auto&z=16`
  : `https://yandex.uz/maps/?text=${encodeURIComponent(String(o.location || '').split(' | ')[0])}`);

export const yandexNavi = (o) => `yandexnavi://build_route_on_map?lat_to=${fix(o.latitude)}&lon_to=${fix(o.longitude)}`;

export const isTouchDevice = () => window.matchMedia?.('(pointer: coarse)').matches;

/** Yandex Go'dagi «Kuryerga izoh» uchun matn */
export function courierNote(o) {
  const address = String(o.location || '').split(' | ').filter((p) => !p.startsWith('http')).join(', ');
  const details = [o.entrance && `podyezd ${o.entrance}`, o.floor && `qavat ${o.floor}`, o.apartment && `xonadon ${o.apartment}`, o.doorCode && `domofon ${o.doorCode}`].filter(Boolean).join(', ');
  const items = (Array.isArray(o.items) ? o.items : []).map((i) => `${i.name}${i.variant ? ` (${VARIANT[i.variant]})` : ''} × ${i.quantity}`).join('; ');
  const when = o.deliveryAt ? new Date(o.deliveryAt).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  return [
    `Honim House — buyurtma #${o.id}`,
    `Mijoz: ${o.customerName}, ${o.phone}`,
    address && `Manzil: ${address}`,
    details,
    when && `Vaqt: ${when}`,
    items,
    o.paymentMethod === 'card' ? "To'langan (karta)" : `Naqd olinadi: ${money(o.total)}`,
  ].filter(Boolean).join('\n');
}
