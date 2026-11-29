const { Router } = require('express');
const adminController = require('../controllers/adminController');
const { adminAuth } = require('../middlewares/auth.middleware');

const router = Router();

router.use(adminAuth);

router.post('/login', adminController.login);
router.get('/stats', adminController.stats);

router.get('/orders', adminController.listOrders);
router.patch('/orders/:id/status', adminController.updateOrderStatus);
router.delete('/orders/:id', adminController.deleteOrder);

router.get('/products', adminController.listProducts);
router.post('/products', adminController.createProduct);
router.put('/products/:id', adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

module.exports = router;
