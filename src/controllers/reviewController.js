const pool = require('../config/db');
const {
    createReview,
    getReviewByOrderId,
    getReviewsByRestaurantId
} = require('../models/reviewModel');

exports.createOrderReview = async(req, res) => {
    try {
        const userId = req.user.id;
        const { orderId, rating, comment } = req.body;

        if (!orderId || !rating) {
            return res.status(400).json({
                status: 'fail',
                message: 'orderId and rating are required'
            });
        }

        const numericRating = Number(rating);

        if (numericRating < 1 || numericRating > 5) {
            return res.status(400).json({
                status: 'fail',
                message: 'Rating must be between 1 and 5'
            });
        }

        const [orders] = await pool.query(
            `SELECT id, user_id, restaurant_id
             FROM orders
             WHERE id = ? AND user_id = ?`, [orderId, userId]
        );

        if (!orders.length) {
            return res.status(404).json({
                status: 'fail',
                message: 'Order not found'
            });
        }

        const existing = await getReviewByOrderId(orderId);
        if (existing) {
            return res.status(400).json({
                status: 'fail',
                message: 'Review already submitted for this order'
            });
        }

        const order = orders[0];

        const review = await createReview({
            userId,
            restaurantId: order.restaurant_id,
            orderId,
            rating: numericRating,
            comment
        });

        res.status(201).json({
            status: 'success',
            review
        });
    } catch (err) {
        console.error('Create review error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to create review'
        });
    }
};

exports.getReviewForOrder = async(req, res) => {
    try {
        const orderId = parseInt(req.params.orderId, 10);

        if (!orderId) {
            return res.status(400).json({
                status: 'fail',
                message: 'Invalid order id'
            });
        }

        const review = await getReviewByOrderId(orderId);

        res.json({
            status: 'success',
            review
        });
    } catch (err) {
        console.error('Get review by order error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to load review'
        });
    }
};

exports.getRestaurantReviews = async(req, res) => {
    try {
        const restaurantId = parseInt(req.params.restaurantId, 10);

        if (!restaurantId) {
            return res.status(400).json({
                status: 'fail',
                message: 'Invalid restaurant id'
            });
        }

        const reviews = await getReviewsByRestaurantId(restaurantId);

        res.json({
            status: 'success',
            reviews
        });
    } catch (err) {
        console.error('Get restaurant reviews error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to load restaurant reviews'
        });
    }
};