const Product = require('../models/Product');
const Order = require('../models/Order');

const STATUSES = ['KUTILMOQDA', 'YETKAZILDI'];

function parseProduct(body, partial = false) {
  const errors = [];
  const data = {};

  if (body.name !== undefined || !partial) {
    if (!body.name || !String(body.name).trim()) errors.push('Nomi kerak');
    else data.name = String(body.name).trim();
  }
  if (body.imageUrl !== undefined || !partial) {
    if (!body.imageUrl || !String(body.imageUrl).trim()) errors.push('Rasm URL kerak');
    else data.imageUrl = String(body.imageUrl).trim();
  }
  if (body.description !== undefined || !partial) {
    data.description = String(body.description || '').trim();
  }
  if (body.category !== undefined || !partial) {
    if (!body.category || !String(body.category).trim()) errors.push('Kategoriya kerak');
    else data.category = String(body.category).trim();
  }
  if (body.newPrice !== undefined || !partial) {
    const n = parseInt(body.newPrice, 10);
    if (!Number.isFinite(n) || n <= 0) errors.push("Yangi narx noto'g'ri");
    else data.newPrice = n;
  }
  if (body.oldPrice !== undefined) {
    const n = parseInt(body.oldPrice, 10);
    data.oldPrice = Number.isFinite(n) && n > 0 ? n : null;
  }
  if (body.ingredients !== undefined) {
    const list = Array.isArray(body.ingredients) ? body.ingredients : String(body.ingredients).split(',');
    data.ingredients = list.map((s) => String(s).trim()).filter(Boolean);
  }
  return { data, errors };
}

const adminController = {
  login(req, res) {
    res.json({ ok: true });
  },

  async stats(req, res) {
    res.json(await Order.stats());
  },

  async listOrders(req, res) {
    const status = STATUSES.includes(req.query.status) ? req.query.status : undefined;
    res.json(await Order.findAll({ status }));
  },

  async updateOrderStatus(req, res) {
    const { status } = req.body || {};
    if (!STATUSES.includes(status)) return res.status(400).json({ error: "Holat noto'g'ri" });
    res.json(await Order.updateStatus(req.params.id, status));
  },

  async deleteOrder(req, res) {
    await Order.remove(req.params.id);
    res.json({ ok: true });
  },

  async listProducts(req, res) {
    res.json(await Product.findAll());
  },

  async createProduct(req, res) {
    const { data, errors } = parseProduct(req.body || {});
    if (errors.length) return res.status(400).json({ error: errors.join(', ') });
    res.status(201).json(await Product.create(data));
  },

  async updateProduct(req, res) {
    const { data, errors } = parseProduct(req.body || {}, true);
    if (errors.length) return res.status(400).json({ error: errors.join(', ') });
    res.json(await Product.update(req.params.id, data));
  },

  async deleteProduct(req, res) {
    await Product.remove(req.params.id);
    res.json({ ok: true });
  },
};

module.exports = adminController;
