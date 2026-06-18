const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');
const { adminOnly } = require('../middlewares/adminMiddleware');

router.use(protect);

// Create new order
router.post('/', orderController.createOrder);

// Clear logged-in user's order history
router.delete('/clear/all', orderController.clearMyOrders);

// Admin: get all orders
router.get('/admin/all', adminOnly, orderController.getAllOrdersAdmin);

// Logged-in user's all orders
router.get('/my', orderController.getMyOrders);

// Specific order detail
router.get('/:id', orderController.getMyOrderById);

// Admin: update order status
router.patch('/:id/status', adminOnly, orderController.updateOrderStatus);

module.exports = router;