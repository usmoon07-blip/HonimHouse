/* Yandex Dostavka (Yandex Go Delivery B2B, Cargo API v2) — buyurtmani kuryerga uzatish.
   Hujjat: https://yandex.ru/support2/delivery-profile/ru/api/express/openapi/IntegrationV2ClaimsCreate
   Token, oshxona manzili va koordinatalari Admin Panel → Sozlamalar'da saqlanadi. */
const crypto = require('crypto');
const Setting = require('../models/Setting');

const BASE = 'https://b2b.taxi.yandex.net/b2b/cargo/integration/v2';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const STATUS_UZ = {
  new: 'Yaratildi', estimating: 'Narx hisoblanmoqda', ready_for_approval: 'Tasdiq kutilmoqda', accepted: 'Tasdiqlandi',
  performer_lookup: 'Kuryer qidirilmoqda', performer_draft: 'Kuryer qidirilmoqda', performer_found: 'Kuryer topildi',
  pickup_arrived: 'Kuryer oshxonada', ready_for_pickup_confirmation: 'Olib ketish tasdiqlanmoqda', pickuped: 'Kuryer olib ketdi',
  delivery_arrived: 'Kuryer manzilda', ready_for_delivery_confirmation: 'Topshirilmoqda', delivered: 'Yetkazildi', delivered_finish: 'Yetkazildi',
  cancelled: 'Bekor qilindi', cancelled_with_payment: 'Bekor qilindi', cancelled_by_taxi: 'Kuryer bekor qildi', failed: 'Xato', estimating_failed: 'Narx hisoblanmadi',
};

async function call(token, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Accept-Language': 'ru', 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
    signal: AbortSignal.timeout(8000),
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { /* matn */ }
  if (!res.ok) {
    const msg = data?.message || data?.code || text.slice(0, 200) || `HTTP ${res.status}`;
    const err = new Error(`Yandex: ${msg}`);
    err.status = res.status === 401 || res.status === 403 ? 400 : 502;
    throw err;
  }
  return data;
}

const num = (v) => {
  const n = parseFloat(String(v || '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

/** Sozlamalar to'liqmi */
async function readiness() {
  const s = await Setting.getAll();
  const missing = [];
  if (!s.yandexToken) missing.push('Yandex API token');
  if (!s.kitchenAddress) missing.push('oshxona manzili');
  if (num(s.kitchenLat) == null || num(s.kitchenLng) == null) missing.push('oshxona koordinatalari');
  if (!s.kitchenPhone) missing.push('oshxona telefoni');
  return { settings: s, missing };
}

/** Buyurtmani Yandex Dostavka'ga yuboradi: claim yaratadi va narx hisoblangach tasdiqlaydi */
async function sendOrder(order) {
  const { settings: s, missing } = await readiness();
  if (missing.length) {
    const err = new Error(`Admin Panel → Sozlamalar → Yandex Dostavka'da to'ldiring: ${missing.join(', ')}`);
    err.status = 400;
    throw err;
  }
  if (order.latitude == null || order.longitude == null) {
    const err = new Error("Mijoz lokatsiya yubormagan — Yandex uchun koordinata kerak. Mijozdan lokatsiya so'rang.");
    err.status = 400;
    throw err;
  }
  const items = (Array.isArray(order.items) ? order.items : []).map((i, idx) => ({
    extra_id: String(i.productId || `x${idx}`),
    pickup_point: 1,
    droppof_point: 2,
    title: String(i.name).slice(0, 100),
    cost_value: String(i.price * i.quantity),
    cost_currency: 'UZS',
    quantity: 1,
    weight: 0.5,
    size: { length: 0.3, width: 0.3, height: 0.1 },
  }));
  const address = String(order.location || '').split(' | ').filter((p) => !p.startsWith('http')).join(', ') || 'Lokatsiya bo\'yicha';
  const comment = [
    order.entrance && `Podyezd: ${order.entrance}`,
    order.floor && `Qavat: ${order.floor}`,
    order.apartment && `Xonadon: ${order.apartment}`,
    order.doorCode && `Domofon: ${order.doorCode}`,
    order.comment,
  ].filter(Boolean).join('. ');
  const body = {
    items,
    route_points: [
      {
        point_id: 1, visit_order: 1, type: 'source',
        contact: { name: 'Honim House', phone: s.kitchenPhone },
        address: { fullname: s.kitchenAddress, coordinates: [num(s.kitchenLng), num(s.kitchenLat)] },
      },
      {
        point_id: 2, visit_order: 2, type: 'destination', external_order_id: `HH-${order.id}`,
        contact: { name: order.customerName, phone: order.phone.replace(/[^\d+]/g, '') },
        address: {
          fullname: address,
          coordinates: [order.longitude, order.latitude],
          ...(order.entrance ? { porch: String(order.entrance) } : {}),
          ...(order.floor ? { sfloor: String(order.floor) } : {}),
          ...(order.apartment ? { sflat: String(order.apartment) } : {}),
          ...(order.doorCode ? { door_code: String(order.doorCode) } : {}),
          ...(comment ? { comment } : {}),
        },
      },
    ],
    client_requirements: { taxi_class: s.yandexTariff || 'express' },
    comment: `Honim House #${order.id}${comment ? `. ${comment}` : ''}`,
  };

  const created = await call(s.yandexToken, `/claims/create?request_id=${crypto.randomUUID()}`, body);
  let info = created;
  for (let i = 0; i < 6 && !['ready_for_approval', 'failed', 'estimating_failed', 'cancelled'].includes(info.status); i += 1) {
    await sleep(1200);
    info = await call(s.yandexToken, `/claims/info?claim_id=${created.id}`);
  }
  const price = info.pricing?.offer?.price || info.pricing?.final_price || null;
  if (info.status === 'ready_for_approval') {
    info = await call(s.yandexToken, `/claims/accept?claim_id=${created.id}`, { version: info.version || 1 });
  }
  return { claimId: created.id, status: info.status, price };
}

async function claimStatus(claimId) {
  const s = await Setting.getAll();
  if (!s.yandexToken || !claimId) return null;
  const info = await call(s.yandexToken, `/claims/info?claim_id=${claimId}`);
  return info.status;
}

module.exports = { sendOrder, claimStatus, readiness, STATUS_UZ };
