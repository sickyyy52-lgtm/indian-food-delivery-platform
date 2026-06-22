const {
    createOrderForUser,
    getOrdersForUser,
    getOrderForUserById,
    updateOrderStatus,
    clearOrdersForUser,
    getAllOrders
} = require('../models/orderModel');

exports.createOrder = async(req, res) => {
    try {
        const userId = req.user.id;
        const bodyItems = req.body.items;
        const deliveryAddress = req.body.deliveryAddress;
        const paymentMethod = String(req.body.paymentMethod || 'COD').toUpperCase();

        console.log('[Order] create order request body:', {
            userId,
            body: req.body
        });

        if (!Array.isArray(bodyItems) || bodyItems.length === 0) {
            return res
                .status(400)
                .json({ status: 'fail', message: 'Order items are required' });
        }

        const items = bodyItems
            .map((it) => ({
                foodItemId: Number(it.foodItemId || it.id),
                quantity: Number(it.quantity) || 1
            }))
            .filter((it) => it.foodItemId);

        if (!items.length) {
            return res
                .status(400)
                .json({ status: 'fail', message: 'No valid items in order' });
        }

        if (paymentMethod !== 'COD') {
            return res.status(400).json({
                status: 'fail',
                message: 'Online payments must be completed through Razorpay checkout'
            });
        }

        const result = await createOrderForUser(
            userId,
            items,
            deliveryAddress,
            paymentMethod
        );

        console.log('[Order] create order calculated totals:', {
            userId,
            paymentMethod,
            calculatedSubtotal: result.itemsTotal,
            calculatedDeliveryFee: result.deliveryFee,
            calculatedTax: result.tax,
            calculatedFinalTotal: result.totalAmount
        });

        res.status(201).json({
            status: 'success',
            orderId: result.orderId,
            total_amount: result.totalAmount,
            items_total: result.itemsTotal,
            delivery_fee: result.deliveryFee,
            tax: result.tax
        });
    } catch (err) {
        console.error('Create order error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to create order'
        });
    }
};

exports.getMyOrders = async(req, res) => {
    try {
        const userId = req.user.id;
        const orders = await getOrdersForUser(userId);
        res.json({ status: 'success', orders });
    } catch (err) {
        console.error('Get my orders error:', err);
        res
            .status(500)
            .json({ status: 'error', message: 'Failed to load orders' });
    }
};

exports.getMyOrderById = async(req, res) => {
    try {
        const userId = req.user.id;
        const orderId = parseInt(req.params.id, 10);

        if (!orderId) {
            return res
                .status(400)
                .json({ status: 'fail', message: 'Invalid order id' });
        }

        const order = await getOrderForUserById(orderId, userId);

        if (!order) {
            return res
                .status(404)
                .json({ status: 'fail', message: 'Order not found' });
        }

        res.json({ status: 'success', order });
    } catch (err) {
        console.error('Get order by id error:', err);
        res
            .status(500)
            .json({ status: 'error', message: 'Failed to load order' });
    }
};

exports.updateOrderStatus = async(req, res) => {
    try {
        const orderId = parseInt(req.params.id, 10);
        const { status, note } = req.body;

        if (!orderId || !status) {
            return res.status(400).json({
                status: 'fail',
                message: 'orderId and status are required'
            });
        }

        if (!req.user || req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not allowed' });
        }

        await updateOrderStatus(orderId, status, note);
        res.json({ status: 'success' });
    } catch (err) {
        console.error('Update order status error:', err);
        res
            .status(500)
            .json({ status: 'error', message: 'Failed to update status' });
    }
};

exports.clearMyOrders = async(req, res) => {
    try {
        const userId = req.user.id;
        const result = await clearOrdersForUser(userId);

        res.json({
            status: 'success',
            message: 'Order history cleared successfully',
            deleted: result.deleted
        });
    } catch (err) {
        console.error('Clear orders error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to clear order history'
        });
    }
};

exports.getAllOrdersAdmin = async(req, res) => {
    try {
        const orders = await getAllOrders();
        res.json({
            status: 'success',
            orders
        });
    } catch (err) {
        console.error('Get all orders admin error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to load all orders'
        });
    }
};
