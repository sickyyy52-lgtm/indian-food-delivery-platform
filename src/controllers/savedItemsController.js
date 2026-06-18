const pool = require('../config/db');

// Get user's saved items
exports.getSavedItems = async(req, res) => {
    try {
        const userId = req.user.id;

        const [items] = await pool.query(
            `SELECT si.*, fi.name, fi.price, fi.description, fi.image_url, 
                    fi.is_veg, r.name as restaurant_name, r.id as restaurant_id
             FROM saved_items si
             JOIN food_items fi ON si.food_item_id = fi.id
             JOIN restaurants r ON si.restaurant_id = r.id
             WHERE si.user_id = ?
             ORDER BY si.saved_at DESC`, [userId]
        );

        res.json({ status: 'success', items });

    } catch (err) {
        console.error('Get saved items error:', err);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
};

// Save item for later
exports.saveItem = async(req, res) => {
    try {
        const userId = req.user.id;
        const { foodItemId, restaurantId, quantity } = req.body;

        // Check if already saved
        const [existing] = await pool.query(
            'SELECT * FROM saved_items WHERE user_id = ? AND food_item_id = ?', [userId, foodItemId]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                status: 'fail',
                message: 'Item already saved for later'
            });
        }

        await pool.query(
            'INSERT INTO saved_items (user_id, food_item_id, restaurant_id, quantity) VALUES (?, ?, ?, ?)', [userId, foodItemId, restaurantId, quantity || 1]
        );

        res.json({ status: 'success', message: 'Item saved for later' });

    } catch (err) {
        console.error('Save item error:', err);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
};

// Remove from saved items
exports.removeSavedItem = async(req, res) => {
    try {
        const userId = req.user.id;
        const itemId = req.params.id;

        await pool.query(
            'DELETE FROM saved_items WHERE id = ? AND user_id = ?', [itemId, userId]
        );

        res.json({ status: 'success', message: 'Item removed from saved' });

    } catch (err) {
        console.error('Remove saved item error:', err);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
};

// Move saved item to cart (frontend handles localStorage)
exports.moveToCart = async(req, res) => {
    try {
        const userId = req.user.id;
        const itemId = req.params.id;

        await pool.query(
            'DELETE FROM saved_items WHERE id = ? AND user_id = ?', [itemId, userId]
        );

        res.json({ status: 'success', message: 'Item moved to cart' });

    } catch (err) {
        console.error('Move to cart error:', err);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
};