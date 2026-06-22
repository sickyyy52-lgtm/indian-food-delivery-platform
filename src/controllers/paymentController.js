const crypto = require('crypto');

const {
    razorpay,
    razorpayKeyId,
    isRazorpayConfigured
} = require('../config/razorpay');
const {
    buildOrderDraft,
    createOrderForUser
} = require('../models/orderModel');
const {
    createPaymentTransaction,
    getPaymentTransactionByRazorpayOrderId,
    recordPaymentTransactionResponse,
    markPaymentTransactionPaid,
    markPaymentTransactionFailed
} = require('../models/paymentModel');

function normalizeOrderItems(bodyItems) {
    if (!Array.isArray(bodyItems)) {
        return [];
    }

    return bodyItems
        .map((item) => ({
            foodItemId: Number(item.foodItemId || item.id),
            quantity: Number(item.quantity) || 1
        }))
        .filter((item) => item.foodItemId);
}

function buildReceipt(userId) {
    return `swadify_${userId}_${Date.now()}`.slice(0, 40);
}

function amountToPaise(amount) {
    return Math.round((Number(amount) || 0) * 100);
}

exports.createRazorpayOrder = async(req, res) => {
    try {
        if (!isRazorpayConfigured) {
            return res.status(500).json({
                status: 'error',
                message: 'Razorpay credentials are not configured on the server'
            });
        }

        const userId = req.user.id;
        const frontendAmount = Number(req.body.amount);
        const paymentMethod = String(req.body.paymentMethod || '').toUpperCase();
        const deliveryAddress = String(req.body.deliveryAddress || '').trim();
        const items = normalizeOrderItems(req.body.items);

        console.log('[Payment] create-order request body:', {
            userId,
            body: req.body,
            normalizedItems: items
        });

        if (!Number.isFinite(frontendAmount) || frontendAmount <= 0) {
            return res.status(400).json({
                status: 'fail',
                message: 'A valid amount is required'
            });
        }

        if (!['UPI', 'CARD'].includes(paymentMethod)) {
            return res.status(400).json({
                status: 'fail',
                message: 'Razorpay is only available for UPI and card payments'
            });
        }

        if (!items.length) {
            return res.status(400).json({
                status: 'fail',
                message: 'Order items are required'
            });
        }

        const draft = await buildOrderDraft(
            userId,
            items,
            deliveryAddress,
            paymentMethod
        );

        console.log('[Payment] create-order calculated totals:', {
            calculatedSubtotal: draft.itemsTotal,
            calculatedDeliveryFee: draft.deliveryFee,
            calculatedTax: draft.tax,
            calculatedFinalTotal: draft.totalAmount,
            expectedAmount: draft.totalAmount,
            expectedAmountPaise: amountToPaise(draft.totalAmount),
            receivedAmount: frontendAmount,
            receivedAmountPaise: amountToPaise(frontendAmount)
        });

        if (amountToPaise(frontendAmount) !== amountToPaise(draft.totalAmount)) {
            console.warn('[Payment] order total mismatch detected:', {
                requestBody: req.body,
                calculatedSubtotal: draft.itemsTotal,
                calculatedDeliveryFee: draft.deliveryFee,
                calculatedTax: draft.tax,
                calculatedFinalTotal: draft.totalAmount,
                expectedAmount: draft.totalAmount,
                expectedAmountPaise: amountToPaise(draft.totalAmount),
                receivedAmount: frontendAmount,
                receivedAmountPaise: amountToPaise(frontendAmount)
            });

            return res.status(400).json({
                status: 'fail',
                message: 'Order total mismatch. Please refresh checkout and try again.'
            });
        }

        const razorpayOrder = await razorpay.orders.create({
            amount: amountToPaise(draft.totalAmount),
            currency: 'INR',
            receipt: buildReceipt(userId),
            notes: {
                userId: String(userId),
                paymentMethod,
                restaurantId: String(draft.restaurantId || '')
            }
        });

        await createPaymentTransaction({
            userId,
            razorpayOrderId: razorpayOrder.id,
            amount: draft.totalAmount,
            currency: razorpayOrder.currency || 'INR',
            paymentMethod,
            deliveryAddress: draft.deliveryAddress,
            cartSnapshot: {
                items,
                restaurantId: draft.restaurantId,
                itemsTotal: draft.itemsTotal,
                deliveryFee: draft.deliveryFee,
                tax: draft.tax,
                totalAmount: draft.totalAmount
            },
            responsePayload: razorpayOrder
        });

        res.status(201).json({
            status: 'success',
            keyId: razorpayKeyId,
            order: {
                id: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                receipt: razorpayOrder.receipt
            },
            amount: draft.totalAmount,
            breakdown: {
                itemsTotal: draft.itemsTotal,
                deliveryFee: draft.deliveryFee,
                tax: draft.tax
            }
        });
    } catch (err) {
        console.error('Create Razorpay order error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to create Razorpay order'
        });
    }
};

exports.verifyRazorpayPayment = async(req, res) => {
    try {
        if (!isRazorpayConfigured) {
            return res.status(500).json({
                status: 'error',
                message: 'Razorpay credentials are not configured on the server'
            });
        }

        const userId = req.user.id;
        const razorpayOrderId = req.body.razorpay_order_id;
        const razorpayPaymentId = req.body.razorpay_payment_id;
        const razorpaySignature = req.body.razorpay_signature;

        if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
            return res.status(400).json({
                status: 'fail',
                message: 'razorpay_order_id, razorpay_payment_id and razorpay_signature are required'
            });
        }

        const paymentTransaction =
            await getPaymentTransactionByRazorpayOrderId(razorpayOrderId);

        if (!paymentTransaction) {
            return res.status(404).json({
                status: 'fail',
                message: 'Payment order not found'
            });
        }

        if (Number(paymentTransaction.user_id) !== Number(userId)) {
            return res.status(403).json({
                status: 'fail',
                message: 'You are not allowed to verify this payment'
            });
        }

        if (paymentTransaction.order_id) {
            return res.json({
                status: 'success',
                message: 'Payment already verified',
                orderId: paymentTransaction.order_id,
                totalAmount: Number(paymentTransaction.amount),
                payment: {
                    razorpayOrderId,
                    razorpayPaymentId:
                        paymentTransaction.razorpay_payment_id ||
                        razorpayPaymentId,
                    razorpaySignature:
                        paymentTransaction.razorpay_signature ||
                        razorpaySignature,
                    paymentMethod: paymentTransaction.payment_method,
                    amount: Number(paymentTransaction.amount),
                    currency: paymentTransaction.currency
                }
            });
        }

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpayOrderId}|${razorpayPaymentId}`)
            .digest('hex');

        if (expectedSignature !== razorpaySignature) {
            await markPaymentTransactionFailed(razorpayOrderId, {
                razorpayPaymentId,
                razorpaySignature,
                responsePayload: req.body,
                errorMessage: 'Razorpay signature verification failed'
            });

            return res.status(400).json({
                status: 'fail',
                message: 'Payment signature verification failed'
            });
        }

        await recordPaymentTransactionResponse(razorpayOrderId, {
            razorpayPaymentId,
            razorpaySignature,
            responsePayload: req.body
        });

        const cartSnapshot = paymentTransaction.cart_snapshot || {};
        const items = Array.isArray(cartSnapshot.items)
            ? cartSnapshot.items
            : [];

        const createdOrder = await createOrderForUser(
            userId,
            items,
            paymentTransaction.delivery_address,
            paymentTransaction.payment_method,
            {
                paymentStatus: 'PAID',
                status: 'PENDING',
                statusNote: `Payment received via Razorpay Test Mode (${razorpayPaymentId})`
            }
        );

        await markPaymentTransactionPaid(razorpayOrderId, {
            appOrderId: createdOrder.orderId,
            razorpayPaymentId,
            razorpaySignature,
            responsePayload: {
                ...req.body,
                appOrderId: createdOrder.orderId
            }
        });

        console.info('Razorpay payment verified:', {
            razorpayPaymentId,
            razorpayOrderId,
            razorpaySignature,
            appOrderId: createdOrder.orderId
        });

        res.json({
            status: 'success',
            message: 'Payment verified successfully',
            orderId: createdOrder.orderId,
            totalAmount: createdOrder.totalAmount,
            payment: {
                razorpayOrderId,
                razorpayPaymentId,
                razorpaySignature,
                paymentMethod: paymentTransaction.payment_method,
                amount: Number(paymentTransaction.amount),
                currency: paymentTransaction.currency
            }
        });
    } catch (err) {
        console.error('Verify Razorpay payment error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to verify Razorpay payment'
        });
    }
};
