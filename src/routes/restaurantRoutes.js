const express = require('express');
const restaurantController = require('../controllers/restaurantController');
const { protect } = require('../middlewares/authMiddleware');
const { adminOnly } = require('../middlewares/adminMiddleware');

const router = express.Router();

// Admin routes
router.get('/admin/all', protect, adminOnly, restaurantController.getAllRestaurantsAdmin);
router.post('/admin', protect, adminOnly, restaurantController.createRestaurant);
router.put('/admin/:id', protect, adminOnly, restaurantController.updateRestaurant);
router.delete('/admin/:id', protect, adminOnly, restaurantController.deleteRestaurant);

// User routes
router.get('/', restaurantController.getAllRestaurants);
router.get('/:id', restaurantController.getRestaurantWithMenu);

module.exports = router;