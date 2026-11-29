/* Biznes egasi uchun statistika: tushum, o'rtacha chek, taomlar reytingi, faol soatlar, auditoriya */
const { prisma } = require('../database/connection');

const DAY = 24 * 60 * 60 * 1000;
const TZ_OFFSET_MIN = 5 * 60; // Toshkent UTC+5

const localDate = (d) => new Date(new Date(d).getTime() + TZ_OFFSET_MIN * 60000);
const dayKey = (d) => localDate(d).toISOString().slice(0, 10);
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const change = (cur, prev) => (prev ? Math.round(((cur - prev) / prev) * 1000) / 10 : null);
const median = (arr) => {
  if (!arr.length) return null;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const ACTIVE = ['KUTILMOQDA', 'TAYYORLANMOQDA', 'YOLDA'];

function summarize(orders) {
  const delivered = orders.filter((o) => o.status === 'YETKAZILDI');
  const active = orders.filter((o) => ACTIVE.includes(o.status));
  const cancelled = orders.filter((o) => o.status === 'BEKOR_QILINDI');
  const revenue = delivered.reduce((s, o) => s + o.total, 0);
  return {
    orders: orders.length,
    delivered: delivered.length,
    active: active.length,
    cancelled: cancelled.length,
    revenue,
    avgCheck: delivered.length ? Math.round(revenue / delivered.length) : 0,
    conversion: pct(delivered.length, orders.length),
    cancelRate: pct(cancelled.length, orders.length),
    activeAmount: active.reduce((s, o) => s + o.total, 0),
    portions: orders.reduce((s, o) => s + (Array.isArray(o.items) ? o.items : []).filter((i) => i.productId).reduce((a, i) => a + (i.pieces || 1) * i.quantity, 0), 0),
    cardShare: pct(orders.filter((o) => o.paymentMethod === 'card').length, orders.length),
    extraShare: pct(orders.filter((o) => (Array.isArray(o.items) ? o.items : []).some((i) => !i.productId)).length, orders.length),
  };
}

async function analytics(periodParam) {
  const days = { 1: 1, 7: 7, 30: 30, 90: 90 }[periodParam] || null; // null — butun davr
  const now = new Date();
  const from = days ? new Date(now.getTime() - days * DAY) : null;
  const prevFrom = days ? new Date(now.getTime() - 2 * days * DAY) : null;

  const [allOrders, users, products, reviewAgg] = await Promise.all([
    prisma.order.findMany({
      select: { id: true, userId: true, items: true, total: true, status: true, paymentMethod: true, createdAt: true, updatedAt: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.user.findMany({ select: { id: true, createdAt: true, language: true } }),
    prisma.product.findMany({ select: { id: true, name: true, newPrice: true, isActive: true } }),
    prisma.review.groupBy({ by: ['productId'], where: { isVisible: true }, _avg: { rating: true }, _count: { _all: true } }),
  ]);

  const inPeriod = (d) => !from || new Date(d) >= from;
  const orders = allOrders.filter((o) => inPeriod(o.createdAt));
  const prevOrders = days ? allOrders.filter((o) => new Date(o.createdAt) >= prevFrom && new Date(o.createdAt) < from) : [];

  const summary = summarize(orders);
  const prev = days ? summarize(prevOrders) : null;
  summary.revenueChange = prev ? change(summary.revenue, prev.revenue) : null;
  summary.deliveredChange = prev ? change(summary.delivered, prev.delivered) : null;
  summary.ordersChange = prev ? change(summary.orders, prev.orders) : null;
  summary.avgCheckChange = prev ? change(summary.avgCheck, prev.avgCheck) : null;

  // Yetkazish vaqti (daqiqa): buyurtmadan "Yetkazildi" gacha
  const mins = orders.filter((o) => o.status === 'YETKAZILDI').map((o) => (new Date(o.updatedAt) - new Date(o.createdAt)) / 60000);
  summary.medianDeliveryMin = mins.length ? Math.round(median(mins)) : null;

  // Kunlik tushum
  const chartDays = days && days > 1 ? days : days === 1 ? 7 : 90;
  const byDay = new Map();
  for (const o of allOrders) {
    const k = dayKey(o.createdAt);
    const e = byDay.get(k) || { revenue: 0, orders: 0, delivered: 0 };
    e.orders += 1;
    if (o.status === 'YETKAZILDI') { e.revenue += o.total; e.delivered += 1; }
    byDay.set(k, e);
  }
  const daily = [];
  for (let i = chartDays - 1; i >= 0; i -= 1) {
    const k = dayKey(new Date(now.getTime() - i * DAY));
    daily.push({ date: k, ...(byDay.get(k) || { revenue: 0, orders: 0, delivered: 0 }) });
  }

  // Taomlar reytingi
  const ratingMap = new Map(reviewAgg.map((r) => [r.productId, r]));
  const stats = new Map(products.map((p) => [p.id, {
    id: p.id, name: p.name, price: p.newPrice, isActive: p.isActive, qty: 0, portions: 0, orders: 0, revenue: 0,
  }]));
  for (const o of orders) {
    if (o.status === 'BEKOR_QILINDI') continue;
    for (const it of Array.isArray(o.items) ? o.items : []) {
      if (!it.productId) continue;
      let s = stats.get(it.productId);
      if (!s) {
        s = { id: it.productId, name: `${it.name} (o'chirilgan)`, price: it.price, isActive: false, qty: 0, portions: 0, orders: 0, revenue: 0 };
        stats.set(it.productId, s);
      }
      s.qty += (it.pieces || 1) * it.quantity;
      s.portions += it.variant && it.variant !== 'piece' ? it.quantity : 0;
      s.orders += 1;
      s.revenue += it.price * it.quantity;
    }
  }
  const totalItemsRevenue = [...stats.values()].reduce((a, s) => a + s.revenue, 0);
  const productList = [...stats.values()].map((s) => {
    const r = ratingMap.get(s.id);
    return {
      ...s,
      share: pct(s.revenue, totalItemsRevenue),
      rating: r ? Math.round(r._avg.rating * 10) / 10 : null,
      reviews: r ? r._count._all : 0,
    };
  }).sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);

  // Auditoriya
  const deliveredAll = allOrders.filter((o) => o.status === 'YETKAZILDI');
  const perUser = new Map();
  for (const o of deliveredAll) perUser.set(o.userId, (perUser.get(o.userId) || 0) + 1);
  const newUsers = users.filter((u) => inPeriod(u.createdAt)).length;
  const audience = {
    total: users.length,
    newUsers,
    buyers: perUser.size,
    repeatBuyers: [...perUser.values()].filter((n) => n >= 2).length,
    buyerRate: pct(perUser.size, users.length),
    ltv: perUser.size ? Math.round(deliveredAll.reduce((s, o) => s + o.total, 0) / perUser.size) : 0,
    languages: ['uz', 'ru', 'en'].map((l) => ({ lang: l, count: users.filter((u) => (u.language || 'uz') === l).length })),
  };

  // Voronka
  const uniq = (arr) => new Set(arr).size;
  const funnel = [
    { key: 'visitors', label: 'Botga kirgan (yangi)', value: newUsers },
    { key: 'ordered', label: 'Buyurtma bergan', value: uniq(orders.map((o) => o.userId)) },
    { key: 'delivered', label: 'Yetkazilgan', value: uniq(orders.filter((o) => o.status === 'YETKAZILDI').map((o) => o.userId)) },
    { key: 'repeat', label: 'Qayta buyurtma bergan', value: audience.repeatBuyers },
  ];

  // Faol soatlar (Toshkent vaqti) va hafta kunlari
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, orders: 0 }));
  const weekdays = Array.from({ length: 7 }, (_, d) => ({ day: d, orders: 0 }));
  for (const o of orders) {
    const d = localDate(o.createdAt);
    hours[d.getUTCHours()].orders += 1;
    weekdays[(d.getUTCDay() + 6) % 7].orders += 1;
  }

  const statuses = ['KUTILMOQDA', 'TAYYORLANMOQDA', 'YOLDA', 'YETKAZILDI', 'BEKOR_QILINDI']
    .map((s) => ({ status: s, count: orders.filter((o) => o.status === s).length }));

  return { period: days ? String(days) : 'all', summary, daily, products: productList, audience, funnel, hours, weekdays, statuses };
}

module.exports = { analytics };
