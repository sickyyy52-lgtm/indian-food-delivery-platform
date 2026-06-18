const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/', protect, reviewController.createOrderReview);
router.get('/order/:orderId', protect, reviewController.getReviewForOrder);
router.get('/restaurant/:restaurantId', reviewController.getRestaurantReviews);

module.exports = router;