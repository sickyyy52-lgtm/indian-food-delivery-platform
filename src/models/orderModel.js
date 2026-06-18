const pool = require('../config/db');
const { findUserById } = require('./userModel');

/**
 * Create order for a user.
 * - Validate items
 * - Ensure all items belong to ONE restaurant
 * - Calculate item total + delivery fee
 * - Insert order + order_items
 * - Add initial status "PENDING" to order_status_updates
 */
async function createOrderForUser(
    userId,
    items,
    deliveryAddress,
    paymentMethod = 'COD'
) {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error('Order must contain at least one item');
    }

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        let address = deliveryAddress;
        if (!address) {
            const user = await findUserById(userId);
            if (user && user.address) {
                address = user.address;
            }
        }

        const foodIds = items.map((i) => i.foodItemId);
        const placeholders = foodIds.map(() => '?').join(',');

        const [foodRows] = await conn.query(
            `SELECT id, price, is_available, name, restaurant_id
             FROM food_items
             WHERE id IN (${placeholders})`,
            foodIds
        );

        if (!foodRows.length) {
            throw new Error('No food items found for given ids');
        }

        const foodById = {};
        foodRows.forEach((row) => {
            foodById[row.id] = row;
        });

        let restaurantId = null;
        let itemsTotal = 0;
        const orderItemsPayload = [];

        for (const item of items) {
            const food = foodById[item.foodItemId];

            if (!food) {
                throw new Error(`Food item ${item.foodItemId} not found`);
            }

            if (!food.is_available) {
                throw new Error(`Food item "${food.name}" is not available`);
            }

            if (!restaurantId) {
                restaurantId = food.restaurant_id || null;
            } else if (restaurantId !== food.restaurant_id) {
                throw new Error('All items in one order must be from the same restaurant');
            }

            const qty = Number(item.quantity) || 1;
            const unitPrice = Number(food.price);
            const subtotal = unitPrice * qty;
            itemsTotal += subtotal;

            orderItemsPayload.push({
                food_item_id: food.id,
                quantity: qty,
                unit_price: unitPrice,
                subtotal
            });
        }

        let deliveryFee = 0;
        if (restaurantId) {
            const [rows] = await conn.query(
                'SELECT delivery_fee FROM restaurants WHERE id = ?', [restaurantId]
            );

            if (rows.length && rows[0].delivery_fee != null) {
                deliveryFee = Number(rows[0].delivery_fee);
            }
        }

        const grandTotal = itemsTotal + deliveryFee;

        const [orderResult] = await conn.query(
            `INSERT INTO orders
             (user_id, restaurant_id, total_amount, status, payment_status,
              payment_method, delivery_fee, delivery_address)
             VALUES (?, ?, ?, 'PENDING', 'PENDING', ?, ?, ?)`, [userId, restaurantId, grandTotal, paymentMethod || 'COD', deliveryFee, address || null]
        );

        const orderId = orderResult.insertId;

        const values = orderItemsPayload.map((oi) => [
            orderId,
            oi.food_item_id,
            oi.quantity,
            oi.unit_price,
            oi.subtotal
        ]);

        await conn.query(
            `INSERT INTO order_items
             (order_id, food_item_id, quantity, unit_price, subtotal)
             VALUES ?`, [values]
        );

        await conn.query(
            `INSERT INTO order_status_updates (order_id, status, note)
             VALUES (?, 'PENDING', 'Order placed')`, [orderId]
        );

        await conn.commit();

        return {
            orderId,
            totalAmount: grandTotal,
            itemsTotal,
            deliveryFee
        };
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

/**
 * Logged-in user's all orders + items
 */
async function getOrdersForUser(userId) {
    const [orders] = await pool.query(
        `SELECT o.id,
                o.total_amount,
                o.status,
                o.payment_status,
                o.payment_method,
                o.delivery_fee,
                o.delivery_address,
                o.created_at,
                o.updated_at,
                r.name AS restaurant_name
         FROM orders o
         LEFT JOIN restaurants r ON o.restaurant_id = r.id
         WHERE o.user_id = ?
         ORDER BY o.created_at DESC`, [userId]
    );

    if (!orders.length) return [];

    const orderIds = orders.map((o) => o.id);
    const placeholders = orderIds.map(() => '?').join(',');

    const [items] = await pool.query(
        `SELECT oi.order_id,
                oi.food_item_id,
                oi.quantity,
                oi.unit_price,
                oi.subtotal,
                fi.name AS food_name,
                fi.is_veg,
                c.name AS category_name
         FROM order_items oi
         JOIN food_items fi ON oi.food_item_id = fi.id
         LEFT JOIN categories c ON fi.category_id = c.id
         WHERE oi.order_id IN (${placeholders})`,
        orderIds
    );

    const itemsByOrder = {};
    items.forEach((it) => {
        if (!itemsByOrder[it.order_id]) itemsByOrder[it.order_id] = [];
        itemsByOrder[it.order_id].push({
            food_item_id: it.food_item_id,
            food_name: it.food_name,
            is_veg: it.is_veg,
            category_name: it.category_name,
            quantity: it.quantity,
            unit_price: it.unit_price,
            subtotal: it.subtotal
        });
    });

    return orders.map((o) => ({
        ...o,
        items: itemsByOrder[o.id] || []
    }));
}

/**
 * Single order detail + items + status timeline for logged-in user
 */
async function getOrderForUserById(orderId, userId) {
    const [rows] = await pool.query(
        `SELECT o.id,
                o.total_amount,
                o.status,
                o.payment_status,
                o.payment_method,
                o.delivery_fee,
                o.delivery_address,
                o.created_at,
                o.updated_at,
                r.name AS restaurant_name
         FROM orders o
         LEFT JOIN restaurants r ON o.restaurant_id = r.id
         WHERE o.id = ? AND o.user_id = ?`, [orderId, userId]
    );

    if (!rows.length) return null;

    const order = rows[0];

    const [items] = await pool.query(
        `SELECT oi.order_id,
                oi.food_item_id,
                oi.quantity,
                oi.unit_price,
                oi.subtotal,
                fi.name AS food_name,
                fi.is_veg,
                c.name AS category_name
         FROM order_items oi
         JOIN food_items fi ON oi.food_item_id = fi.id
         LEFT JOIN categories c ON fi.category_id = c.id
         WHERE oi.order_id = ?`, [orderId]
    );

    const [timeline] = await pool.query(
        `SELECT status, note, created_at
         FROM order_status_updates
         WHERE order_id = ?
         ORDER BY created_at ASC`, [orderId]
    );

    order.items = items.map((it) => ({
        food_item_id: it.food_item_id,
        food_name: it.food_name,
        is_veg: it.is_veg,
        category_name: it.category_name,
        quantity: it.quantity,
        unit_price: it.unit_price,
        subtotal: it.subtotal
    }));

    order.timeline = timeline;

    return order;
}

/**
 * Admin/restaurant side: update status + timeline
 */
async function updateOrderStatus(orderId, status, note) {
    await pool.query(
        `INSERT INTO order_status_updates (order_id, status, note)
         VALUES (?, ?, ?)`, [orderId, status, note || null]
    );

    await pool.query(
        `UPDATE orders SET status = ? WHERE id = ?`, [status, orderId]
    );
}

/**
 * Clear all orders of a logged-in user
 */
async function clearOrdersForUser(userId) {
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [orders] = await conn.query(
            `SELECT id FROM orders WHERE user_id = ?`, [userId]
        );

        if (!orders.length) {
            await conn.commit();
            return { deleted: 0 };
        }

        const orderIds = orders.map((o) => o.id);
        const placeholders = orderIds.map(() => '?').join(',');

        await conn.query(
            `DELETE FROM order_status_updates WHERE order_id IN (${placeholders})`,
            orderIds
        );

        await conn.query(
            `DELETE FROM order_items WHERE order_id IN (${placeholders})`,
            orderIds
        );

        const [deleteResult] = await conn.query(
            `DELETE FROM orders WHERE user_id = ?`, [userId]
        );

        await conn.commit();

        return {
            deleted: deleteResult.affectedRows || 0
        };
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

/**
 * Admin: get all orders + customer + restaurant + items
 */
async function getAllOrders() {
    const [orders] = await pool.query(
        `SELECT o.id,
                o.user_id,
                o.total_amount,
                o.status,
                o.payment_status,
                o.payment_method,
                o.delivery_fee,
                o.delivery_address,
                o.created_at,
                o.updated_at,
                u.name AS user_name,
                u.email AS user_email,
                u.phone AS user_phone,
                r.name AS restaurant_name
         FROM orders o
         LEFT JOIN users u ON o.user_id = u.id
         LEFT JOIN restaurants r ON o.restaurant_id = r.id
         ORDER BY o.created_at DESC`
    );

    if (!orders.length) return [];

    const orderIds = orders.map((o) => o.id);
    const placeholders = orderIds.map(() => '?').join(',');

    const [items] = await pool.query(
        `SELECT oi.order_id,
                oi.food_item_id,
                oi.quantity,
                oi.unit_price,
                oi.subtotal,
                fi.name AS food_name
         FROM order_items oi
         JOIN food_items fi ON oi.food_item_id = fi.id
         WHERE oi.order_id IN (${placeholders})`,
        orderIds
    );

    const itemsByOrder = {};
    items.forEach((it) => {
        if (!itemsByOrder[it.order_id]) itemsByOrder[it.order_id] = [];
        itemsByOrder[it.order_id].push({
            food_item_id: it.food_item_id,
            food_name: it.food_name,
            quantity: it.quantity,
            unit_price: it.unit_price,
            subtotal: it.subtotal
        });
    });

    return orders.map((o) => ({
        ...o,
        items: itemsByOrder[o.id] || []
    }));
}

module.exports = {
    createOrderForUser,
    getOrdersForUser,
    getOrderForUserById,
    updateOrderStatus,
    clearOrdersForUser,
    getAllOrders
};