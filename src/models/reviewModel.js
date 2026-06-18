const pool = require('../config/db');

async function createReview({ userId, restaurantId, orderId, rating, comment }) {
    const [result] = await pool.query(
        `INSERT INTO reviews (user_id, restaurant_id, order_id, rating, comment)
         VALUES (?, ?, ?, ?, ?)`, [userId, restaurantId, orderId, rating, comment || null]
    );

    const [rows] = await pool.query(
        `SELECT r.id, r.user_id, r.restaurant_id, r.order_id, r.rating, r.comment, r.created_at,
                u.name AS user_name
         FROM reviews r
         LEFT JOIN users u ON r.user_id = u.id
         WHERE r.id = ?`, [result.insertId]
    );

    return rows[0];
}

async function getReviewByOrderId(orderId) {
    const [rows] = await pool.query(
        `SELECT r.id, r.user_id, r.restaurant_id, r.order_id, r.rating, r.comment, r.created_at,
                u.name AS user_name
         FROM reviews r
         LEFT JOIN users u ON r.user_id = u.id
         WHERE r.order_id = ?`, [orderId]
    );

    return rows[0] || null;
}

async function getReviewsByRestaurantId(restaurantId) {
    const [rows] = await pool.query(
        `SELECT r.id, r.user_id, r.restaurant_id, r.order_id, r.rating, r.comment, r.created_at,
                u.name AS user_name
         FROM reviews r
         LEFT JOIN users u ON r.user_id = u.id
         WHERE r.restaurant_id = ?
         ORDER BY r.created_at DESC`, [restaurantId]
    );

    return rows;
}

async function getAverageRatingByRestaurantId(restaurantId) {
    const [
        [row]
    ] = await pool.query(
        `SELECT 
            COALESCE(AVG(rating), 0) AS averageRating,
            COUNT(*) AS totalReviews
         FROM reviews
         WHERE restaurant_id = ?`, [restaurantId]
    );

    return row;
}

module.exports = {
    createReview,
    getReviewByOrderId,
    getReviewsByRestaurantId,
    getAverageRatingByRestaurantId
};