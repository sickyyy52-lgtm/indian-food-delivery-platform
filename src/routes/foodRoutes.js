const express = require('express');
const router = express.Router();
const foodController = require('../controllers/foodController');
const { protect } = require('../middlewares/authMiddleware');
const { adminOnly } = require('../middlewares/adminMiddleware');

// Admin routes
router.get('/admin/all', protect, adminOnly, foodController.getAllFoodsAdmin);
router.post('/admin', protect, adminOnly, foodController.createFood);
router.put('/admin/:id', protect, adminOnly, foodController.updateFood);
router.delete('/admin/:id', protect, adminOnly, foodController.deleteFood);

// User routes
router.get('/categories', foodController.getCategories);
router.get('/featured', foodController.getFeaturedFoods);
router.get('/:id', foodController.getFoodById);
router.get('/', foodController.getFoods);

module.exports = router;