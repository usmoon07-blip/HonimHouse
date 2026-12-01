const { z } = require('zod');
const config = require('../config/default');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Story = require('../models/Story');
const User = require('../models/User');
const Setting = require('../models/Setting');
const Upload = require('../models/Upload');
const { notifyOrderCreated, notifyReceiptReceived, notifyReview, setUserMenuButton } = require('./botController');
const { t, LANGS } = require('../utils/i18n');
const { VARIANTS, variantPrice, variantPieces, tashkentMinutes, toMinutes } = require('../utils/menu');

const PHONE_RE = /^\+?[0-9\s\-()]{9,20}$/;

const schemas = {
  phone: z.object({ phone: z.string().trim().regex(PHONE_RE, 'err.phone') }),
  language: z.object({ language: z.enum(LANGS) }),
  order: z.object({
    items: z.array(z.object({
      productId: z.number().int().positive(),
      variant: z.enum(VARIANTS).optional().default('box'),
      quantity: z.number().int().min(1).max(100),
    })).min(1, 'err.cartEmpty').max(30),
    addExtra: z.boolean().optional().default(false),
    deliveryAt: z.string().datetime({ offset: true }).optional().nullable(),
    customerName: z.string().trim().min(2, 'err.name').max(80),
    phone: z.string().trim().regex(PHONE_RE, 'err.phone'),
    location: z.string().trim().min(3, 'err.location').max(500),
    comment: z.string().trim().max(500).optional().nullable(),
    paymentMethod: z.enum(['cash', 'card']).optional().default('cash'),
    entrance: z.string().trim().max(20).optional().nullable(),
    floor: z.string().trim().max(20).optional().nullable(),
    apartment: z.string().trim().max(20).optional().nullable(),
    doorCode: z.string().trim().max(30).optional().nullable(),
    latitude: z.number().min(-90).max(90).optional().nullable(),
    longitude: z.number().min(-180).max(180).optional().nullable(),
  }),
  review: z.object({
    productId: z.number().int().positive().optional().nullable(),
    rating: z.number().int().min(1).max(5),
    text: z.string().trim().min(3, 'err.reviewShort').max(1000, 'err.reviewLong'),
  }),
};

const cartController = {
  schemas,

  async config(req, res) {
    res.json({
      payment: await Setting.payment(),
      ...(await Setting.shop()),
      leadHours: config.leadHours,
      // Yandex Geocoder kaliti — brauzer kaliti (domen bilan cheklanadi), sir emas
      mapsKey: (await Setting.getAll()).mapsKey || '',
      shop: {
        name: config.shop.name,
        phone: config.shop.phone,
        telegram: config.shop.telegram,
        instagram: config.shop.instagram,
        address: config.shop.address,
        slogan: config.shop.slogan,
      },
    });
  },

  async catalog(req, res) {
    const [products, stories, reviews, ratings] = await Promise.all([
      Product.listPublic(),
      Story.listActive(),
      Review.listPublic({ take: 30 }),
      Review.ratings(),
    ]);
    const rmap = new Map(ratings.map((r) => [r.productId, r]));
    res.json({
      products: products.map((p) => {
        const r = rmap.get(p.id);
        return { ...p, rating: r ? Math.round(r._avg.rating * 10) / 10 : null, reviewsCount: r ? r._count._all : 0 };
      }),
      stories,
      reviews,
    });
  },

  async me(req, res) {
    const u = req.user;
    const [delivered, reviews] = await Promise.all([Order.deliveredProductIds(u.id), Review.listByUser(u.id)]);
    res.json({
      user: { id: u.id, name: u.name, username: u.username, phone: u.phone, language: u.language },
      delivered,
      reviews,
    });
  },

  async setLanguage(req, res) {
    const user = await User.setLanguage(req.user.id, req.body.language);
    await setUserMenuButton(user.telegramId, user.language).catch(() => {});
    res.json({ language: user.language });
  },

  async updatePhone(req, res) {
    const user = await User.setPhone(req.user.id, req.body.phone);
    res.json({ phone: user.phone });
  },

  async myOrders(req, res) {
    res.json(await Order.listByUser(req.user.id));
  },

  async createOrder(req, res) {
    const { items, addExtra, deliveryAt, customerName, phone, location, comment, paymentMethod, entrance, floor, apartment, doorCode } = req.body;
    let { latitude, longitude } = req.body;
    const m = String(location).match(/[?&]q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if ((latitude == null || longitude == null) && m) { latitude = Number(m[1]); longitude = Number(m[2]); }
    const products = await Product.findManyActive(items.map((i) => i.productId));
    const byId = new Map(products.map((p) => [p.id, p]));
    if (items.some((i) => !byId.has(i.productId))) {
      return res.status(400).json({ message: t(req.lang, 'err.productsGone') });
    }

    // Yetkazish vaqti: kamida leadHours soat keyin va ish vaqti ichida
    const shop = await Setting.shop();
    const when = deliveryAt ? new Date(deliveryAt) : null;
    const minTime = Date.now() + config.leadHours * 3600 * 1000 - 10 * 60 * 1000;
    if (!when || Number.isNaN(when.getTime()) || when.getTime() < minTime || when.getTime() > Date.now() + 14 * 86400 * 1000) {
      return res.status(400).json({ message: t(req.lang, 'err.deliveryTime', { h: config.leadHours }), field: 'deliveryAt' });
    }
    const mins = tashkentMinutes(when);
    if (mins < toMinutes(shop.workStart) || mins > toMinutes(shop.workEnd)) {
      return res.status(400).json({ message: t(req.lang, 'err.workHours', { start: shop.workStart, end: shop.workEnd }), field: 'deliveryAt' });
    }

    // Narxlar faqat bazadan olinadi (Mini App'dagi narxga ishonilmaydi)
    const merged = new Map();
    for (const i of items) {
      const key = `${i.productId}:${i.variant}`;
      merged.set(key, { ...i, quantity: Math.min((merged.get(key)?.quantity || 0) + i.quantity, 100) });
    }
    const orderItems = [];
    for (const i of merged.values()) {
      const p = byId.get(i.productId);
      const price = variantPrice(p, i.variant);
      if (!price) return res.status(400).json({ message: t(req.lang, 'err.variant') });
      orderItems.push({
        productId: p.id, name: p.name, variant: i.variant, pieces: variantPieces(p, i.variant), price, quantity: i.quantity, imageUrl: p.imageUrl,
      });
    }
    if (addExtra && shop.extra) orderItems.push({ productId: null, name: shop.extra.name, price: shop.extra.price, quantity: 1, imageUrl: null });
    const total = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);

    const pay = await Setting.payment();
    let method = paymentMethod === 'card' ? 'card' : 'cash';
    if (method === 'card' && !pay.cardEnabled) method = 'cash';
    if (method === 'cash' && !pay.cashEnabled && pay.cardEnabled) method = 'card';

    await User.updateProfile(req.user.id, { name: customerName, phone });
    const order = await Order.create({
      userId: req.user.id,
      items: orderItems,
      total,
      customerName,
      phone,
      location,
      deliveryAt: when,
      latitude: latitude ?? null,
      longitude: longitude ?? null,
      entrance: entrance || null,
      floor: floor || null,
      apartment: apartment || null,
      doorCode: doorCode || null,
      comment: comment || null,
      paymentMethod: method,
    });
    await notifyOrderCreated(order).catch((e) => console.error('Bot xabari yuborilmadi:', e.message));
    return res.status(201).json(order);
  },

  async uploadReceipt(req, res) {
    if (!req.file) return res.status(400).json({ message: t(req.lang, 'err.receiptMissing') });
    const order = await Order.findById(req.id);
    if (!order || order.userId !== req.user.id) return res.status(404).json({ message: t(req.lang, 'err.orderNotFound') });
    if (order.paymentMethod !== 'card' || order.status !== 'KUTILMOQDA') {
      return res.status(400).json({ message: t(req.lang, 'err.receiptNotNeeded') });
    }
    const saved = await Upload.create({ mimeType: req.file.mimetype, data: req.file.buffer });
    const updated = await Order.setReceipt(order.id, `/uploads/${saved.id}`);
    await notifyReceiptReceived(updated, req.file.buffer).catch((e) => console.error('Bot xabari yuborilmadi:', e.message));
    return res.json(updated);
  },

  async productReviews(req, res) {
    res.json(await Review.listPublic({ productId: req.id }));
  },

  async reviews(req, res) {
    res.json(await Review.listPublic({ take: 100 }));
  },

  async addReview(req, res) {
    const { productId, rating, text } = req.body;
    let product = null;
    if (productId) {
      const delivered = await Order.deliveredProductIds(req.user.id);
      if (!delivered.includes(productId)) return res.status(403).json({ message: t(req.lang, 'err.reviewNotDelivered') });
      await Review.upsert(req.user.id, productId, { rating, text });
      product = await Product.findById(productId);
    } else {
      await Review.saveGeneral(req.user.id, { rating, text });
    }
    await notifyReview(req.user, { rating, text, product }).catch((e) => console.error('Fikr xabari yuborilmadi:', e.message));
    return res.status(201).json({ ok: true });
  },
};

module.exports = cartController;
