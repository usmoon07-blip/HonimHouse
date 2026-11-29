const config = require('../config/default');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const botController = require('./botController');

const cartController = {
  async getProducts(req, res) {
    const products = await Product.findAll();
    res.json(products);
  },

  async getMe(req, res) {
    res.json(req.user);
  },

  async getMyOrders(req, res) {
    const orders = await Order.findByUser(req.user.id);
    res.json(orders);
  },

  async createOrder(req, res) {
    const { items, addCola, location, phone, name, comment } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Savatcha bo'sh" });
    }
    if (!location || String(location).trim().length < 3) {
      return res.status(400).json({ error: 'Manzilni kiriting' });
    }
    const cleanPhone = String(phone || req.user.phone || '').trim();
    if (cleanPhone.replace(/\D/g, '').length < 9) {
      return res.status(400).json({ error: 'Telefon raqamini kiriting' });
    }

    const products = await Product.findManyByIds(items.map((i) => i.productId));
    const byId = new Map(products.map((p) => [p.id, p]));

    const orderItems = [];
    for (const item of items) {
      const product = byId.get(Number(item.productId));
      const quantity = Math.min(Math.max(parseInt(item.quantity, 10) || 0, 0), 50);
      if (!product || quantity === 0) continue;
      orderItems.push({
        productId: product.id,
        name: product.name,
        price: product.newPrice,
        quantity,
        imageUrl: product.imageUrl,
      });
    }
    if (orderItems.length === 0) {
      return res.status(400).json({ error: 'Mahsulotlar topilmadi' });
    }
    if (addCola) {
      orderItems.push({ productId: null, name: 'Coca-Cola 0.5L', price: config.colaPrice, quantity: 1, imageUrl: null });
    }

    const total = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const user = await User.updateProfile(req.user.id, {
      name: name ? String(name).trim().slice(0, 100) : undefined,
      phone: cleanPhone.slice(0, 30),
    });

    const order = await Order.create({
      userId: user.id,
      items: orderItems,
      total,
      location: String(location).trim().slice(0, 500),
      comment: comment ? String(comment).trim().slice(0, 500) : null,
    });

    botController.notifyOrderAccepted(user, order);
    res.status(201).json(order);
  },
};

module.exports = cartController;
