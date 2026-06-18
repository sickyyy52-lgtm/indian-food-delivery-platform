const pool = require('../config/db');

// Validate and apply coupon
exports.validateCoupon = async(req, res) => {
    try {
        const { code, subtotal } = req.body;
        const userId = req.user.id;

        // Find coupon
        const [coupons] = await pool.query(
            `SELECT * FROM coupons 
             WHERE code = ? AND is_active = 1 
             AND valid_to > NOW() 
             AND (usage_limit IS NULL OR used_count < usage_limit)`, [code]
        );

        if (coupons.length === 0) {
            return res.status(404).json({
                status: 'fail',
                message: 'Invalid or expired coupon'
            });
        }

        const coupon = coupons[0];

        // Check minimum order amount
        if (subtotal < coupon.min_order_amount) {
            return res.status(400).json({
                status: 'fail',
                message: `Minimum order amount for this coupon is ₹${coupon.min_order_amount}`
            });
        }

        // Check if user already used this coupon
        const [userCoupons] = await pool.query(
            'SELECT * FROM user_coupons WHERE user_id = ? AND coupon_id = ?', [userId, coupon.id]
        );

        if (userCoupons.length > 0) {
            return res.status(400).json({
                status: 'fail',
                message: 'You have already used this coupon'
            });
        }

        // Calculate discount
        let discountAmount = 0;
        if (coupon.discount_type === 'percentage') {
            discountAmount = (subtotal * coupon.discount_value) / 100;
            if (coupon.max_discount_amount && discountAmount > coupon.max_discount_amount) {
                discountAmount = coupon.max_discount_amount;
            }
        } else {
            discountAmount = coupon.discount_value;
        }

        res.json({
            status: 'success',
            coupon: {
                id: coupon.id,
                code: coupon.code,
                discount_type: coupon.discount_type,
                discount_value: coupon.discount_value,
                discountAmount: Math.round(discountAmount),
                description: coupon.description
            }
        });

    } catch (err) {
        console.error('Coupon validation error:', err);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
};

// Apply coupon to order (called during checkout)
exports.applyCoupon = async(req, res) => {
    try {
        const { couponId, orderId } = req.body;
        const userId = req.user.id;

        await pool.query(
            'INSERT INTO user_coupons (user_id, coupon_id, order_id) VALUES (?, ?, ?)', [userId, couponId, orderId]
        );

        // Increment coupon usage count
        await pool.query(
            'UPDATE coupons SET used_count = used_count + 1 WHERE id = ?', [couponId]
        );

        res.json({ status: 'success', message: 'Coupon applied successfully' });

    } catch (err) {
        console.error('Apply coupon error:', err);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
};