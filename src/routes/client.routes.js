const { Router } = require('express');
const cartController = require('../controllers/cartController');
const { telegramAuth } = require('../middlewares/auth.middleware');

const router = Router();

router.get('/products', cartController.getProducts);
router.get('/me', telegramAuth, cartController.getMe);
router.get('/orders/my', telegramAuth, cartController.getMyOrders);
router.post('/orders', telegramAuth, cartController.createOrder);

module.exports = router;
