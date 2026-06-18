const pool = require('../config/db');

exports.getDashboardStats = async(req, res) => {
    try {
        const [
            [usersResult]
        ] = await pool.query(
            `SELECT COUNT(*) AS totalUsers FROM users`
        );

        const [
            [restaurantsResult]
        ] = await pool.query(
            `SELECT COUNT(*) AS totalRestaurants FROM restaurants`
        );

        const [
            [foodsResult]
        ] = await pool.query(
            `SELECT COUNT(*) AS totalFoods FROM food_items`
        );

        const [
            [ordersResult]
        ] = await pool.query(
            `SELECT COUNT(*) AS totalOrders FROM orders`
        );

        const [
            [pendingOrdersResult]
        ] = await pool.query(
            `SELECT COUNT(*) AS pendingOrders FROM orders WHERE status = 'PENDING'`
        );

        const [
            [revenueResult]
        ] = await pool.query(
            `SELECT COALESCE(SUM(total_amount), 0) AS totalRevenue FROM orders`
        );

        const [recentOrders] = await pool.query(
            `SELECT o.id,
                    o.total_amount,
                    o.status,
                    o.payment_status,
                    o.created_at,
                    u.name AS user_name,
                    r.name AS restaurant_name
             FROM orders o
             LEFT JOIN users u ON o.user_id = u.id
             LEFT JOIN restaurants r ON o.restaurant_id = r.id
             ORDER BY o.created_at DESC
             LIMIT 5`
        );

        const [statusCounts] = await pool.query(
            `SELECT status, COUNT(*) AS count
             FROM orders
             GROUP BY status`
        );

        res.json({
            status: 'success',
            stats: {
                totalUsers: usersResult.totalUsers || 0,
                totalRestaurants: restaurantsResult.totalRestaurants || 0,
                totalFoods: foodsResult.totalFoods || 0,
                totalOrders: ordersResult.totalOrders || 0,
                pendingOrders: pendingOrdersResult.pendingOrders || 0,
                totalRevenue: revenueResult.totalRevenue || 0
            },
            recentOrders,
            charts: {
                orderStatus: statusCounts || []
            }
        });
    } catch (err) {
        console.error('Admin dashboard stats error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to load dashboard stats'
        });
    }
};