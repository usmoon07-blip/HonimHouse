const multer = require('multer');
const { z } = require('zod');
const config = require('../config/default');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Story = require('../models/Story');
const User = require('../models/User');
const Upload = require('../models/Upload');
const Setting = require('../models/Setting');
const { signAdminToken, safeEqual } = require('../middlewares/auth.middleware');
const { changeOrderStatus } = require('./botController');
const { analytics } = require('../services/analytics');
const yandex = require('../services/yandexDelivery');

const STATUSES = ['KUTILMOQDA', 'TAYYORLANMOQDA', 'YOLDA', 'YETKAZILDI', 'BEKOR_QILINDI'];
const optText = (max) => z.string().trim().max(max).optional().nullable().transform((v) => v || null);
const lines = z.array(z.string().trim().min(1).max(200)).max(40).optional().default([]);

const schemas = {
  login: z.object({ password: z.string().min(1, 'Parolni kiriting') }),
  status: z.object({ status: z.enum(STATUSES) }),
  visible: z.object({ isVisible: z.boolean() }),
  settings: z.object({
    cardNumber: z.string().trim().max(40).optional(),
    cardHolder: z.string().trim().max(80).optional(),
    paymentNote: z.string().trim().max(500).optional(),
    cardEnabled: z.enum(['true', 'false']).optional(),
    extraEnabled: z.enum(['true', 'false']).optional(),
    extraName: z.string().trim().max(60).optional(),
    extraPrice: z.string().trim().regex(/^\d{0,9}$/, "Narx faqat raqam bo'lsin").optional(),
    workStart: z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Vaqt 09:00 ko\'rinishida bo\'lsin').optional(),
    workEnd: z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Vaqt 21:00 ko\'rinishida bo\'lsin').optional(),
    cashEnabled: z.enum(['true', 'false']).optional(),
    yandexToken: z.string().trim().max(400).optional(),
    yandexTariff: z.enum(['express', 'courier', 'cargo']).optional(),
    kitchenAddress: z.string().trim().max(300).optional(),
    kitchenLat: z.string().trim().regex(/^$|^-?\d{1,2}(\.\d+)?$/, "Kenglik noto'g'ri (masalan 41.311)").optional(),
    kitchenLng: z.string().trim().regex(/^$|^-?\d{1,3}(\.\d+)?$/, "Uzunlik noto'g'ri (masalan 69.279)").optional(),
    kitchenPhone: z.string().trim().max(30).optional(),
    mapsKey: z.string().trim().max(100).regex(/^[A-Za-z0-9-]*$/, "Kalit noto'g'ri").optional(),
  }),
  product: z.object({
    name: z.string().trim().min(2, 'Taom nomini kiriting').max(80),
    nameRu: optText(80),
    nameEn: optText(80),
    description: z.string().trim().max(2000).optional().default(''),
    descriptionRu: optText(2000),
    descriptionEn: optText(2000),
    ingredients: lines,
    ingredientsRu: lines,
    ingredientsEn: lines,
    imageUrl: z.string().trim().min(1, "Rasm qo'shing").max(1000),
    oldPrice: z.union([z.number().int().min(0), z.null()]).optional().transform((v) => (v ? v : null)),
    newPrice: z.number({ invalid_type_error: '1 dona narxini kiriting' }).int().min(1, "Narx noto'g'ri"),
    portionSize: z.number().int().min(1).max(100).optional().default(10),
    boxPrice: z.union([z.number().int().min(0), z.null()]).optional().transform((v) => (v ? v : null)),
    trayPrice: z.union([z.number().int().min(0), z.null()]).optional().transform((v) => (v ? v : null)),
    category: z.string().trim().min(1, 'Kategoriyani kiriting').max(40),
    categoryRu: optText(40),
    categoryEn: optText(40),
    badge: optText(20),
    isActive: z.boolean().optional().default(true),
    sortOrder: z.number().int().optional().default(0),
  }),
  story: z.object({
    title: z.string().trim().min(1, 'Sarlavhani kiriting').max(30),
    titleRu: optText(30),
    titleEn: optText(30),
    imageUrl: z.string().trim().min(1, "Rasm qo'shing").max(1000),
    text: optText(300),
    textRu: optText(300),
    textEn: optText(300),
    isActive: z.boolean().optional().default(true),
    sortOrder: z.number().int().optional().default(0),
  }),
};

const crud = (Model) => ({
  list: async (req, res) => res.json(await Model.listAll()),
  create: async (req, res) => res.status(201).json(await Model.create(req.body)),
  update: async (req, res) => res.json(await Model.update(req.id, req.body)),
  remove: async (req, res) => {
    await Model.remove(req.id);
    res.json({ ok: true });
  },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) return cb(null, true);
    const err = new Error('Faqat rasm (JPG, PNG, WEBP, GIF) yuklash mumkin');
    err.status = 400;
    return cb(err);
  },
});

/** Yandex tokenini Admin Panelda to'liq ko'rsatmaymiz */
function maskSettings(s) {
  return { ...s, yandexToken: s.yandexToken ? `••••${s.yandexToken.slice(-4)}` : '' };
}

const adminController = {
  schemas,
  uploadMiddleware: upload.single('file'),

  login(req, res) {
    if (!safeEqual(req.body.password, config.admin.password)) {
      req.loginFailed();
      return res.status(401).json({ message: "Parol noto'g'ri" });
    }
    req.loginSucceeded();
    return res.json({ token: signAdminToken() });
  },

  async stats(req, res) {
    const [orders, customers, reviews] = await Promise.all([Order.stats(), User.count(), Review.count()]);
    res.json({ ...orders, customers, reviews });
  },

  async analytics(req, res) {
    res.json(await analytics(String(req.query.period || '30')));
  },

  async orders(req, res) {
    res.json(await Order.list({ status: req.query.status }));
  },

  async setOrderStatus(req, res) {
    const order = await changeOrderStatus(req.id, req.body.status);
    if (!order) return res.status(404).json({ message: 'Buyurtma topilmadi' });
    return res.json(await Order.findById(req.id));
  },

  async deleteOrder(req, res) {
    await Order.remove(req.id);
    res.json({ ok: true });
  },

  products: crud(Product),
  stories: crud(Story),

  async reviews(req, res) {
    res.json(await Review.listAll());
  },

  async setReviewVisible(req, res) {
    res.json(await Review.setVisible(req.id, req.body.isVisible));
  },

  async deleteReview(req, res) {
    await Review.remove(req.id);
    res.json({ ok: true });
  },

  async getSettings(req, res) {
    res.json(maskSettings(await Setting.getAll()));
  },

  async saveSettings(req, res) {
    const body = { ...req.body };
    if (body.yandexToken && body.yandexToken.startsWith('••••')) delete body.yandexToken; // o'zgarmagan (yashirilgan) token
    const saved = await Setting.setMany(body);
    res.json(maskSettings(saved));
  },

  /** Buyurtmani Yandex Dostavka'ga yuborish */
  async sendToYandex(req, res) {
    const order = await Order.findById(req.id);
    if (!order) return res.status(404).json({ message: 'Buyurtma topilmadi' });
    if (order.yandexClaimId && !/cancel|fail/.test(order.yandexStatus || '')) {
      return res.status(400).json({ message: 'Bu buyurtma Yandex Dostavka\'ga allaqachon yuborilgan' });
    }
    try {
      const r = await yandex.sendOrder(order);
      await Order.setYandex(order.id, r.claimId, r.status);
      if (['KUTILMOQDA', 'TAYYORLANMOQDA'].includes(order.status)) await changeOrderStatus(order.id, 'YOLDA');
      return res.json({ ...(await Order.findById(order.id)), yandexPrice: r.price });
    } catch (e) {
      return res.status(e.status || 502).json({ message: e.message });
    }
  },

  async yandexStatus(req, res) {
    const order = await Order.findById(req.id);
    if (!order?.yandexClaimId) return res.status(404).json({ message: 'Yandex buyurtmasi yo\'q' });
    try {
      const status = await yandex.claimStatus(order.yandexClaimId);
      await Order.setYandex(order.id, order.yandexClaimId, status);
      return res.json(await Order.findById(order.id));
    } catch (e) {
      return res.status(e.status || 502).json({ message: e.message });
    }
  },

  async upload(req, res) {
    if (!req.file) return res.status(400).json({ message: 'Fayl tanlanmadi' });
    const saved = await Upload.create({ mimeType: req.file.mimetype, data: req.file.buffer });
    return res.json({ url: `/uploads/${saved.id}` });
  },
};

module.exports = adminController;
