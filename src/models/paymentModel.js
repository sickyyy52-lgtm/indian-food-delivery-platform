const pool = require('../config/db');

const CREATE_PAYMENT_TRANSACTIONS_TABLE_SQL = `
    CREATE TABLE IF NOT EXISTS payment_transactions (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        user_id INT UNSIGNED NOT NULL,
        order_id INT UNSIGNED DEFAULT NULL,
        razorpay_order_id VARCHAR(100) NOT NULL,
        razorpay_payment_id VARCHAR(100) DEFAULT NULL,
        razorpay_signature VARCHAR(255) DEFAULT NULL,
        amount DECIMAL(10,2) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        payment_method VARCHAR(20) NOT NULL,
        delivery_address TEXT DEFAULT NULL,
        status ENUM('CREATED', 'PAID', 'FAILED') NOT NULL DEFAULT 'CREATED',
        cart_snapshot LONGTEXT NOT NULL,
        response_payload LONGTEXT DEFAULT NULL,
        error_message VARCHAR(255) DEFAULT NULL,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uk_payment_transactions_razorpay_order_id (razorpay_order_id),
        KEY idx_payment_transactions_user_id (user_id),
        KEY idx_payment_transactions_order_id (order_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

let paymentTableReadyPromise = null;

function ensurePaymentTable() {
    if (!paymentTableReadyPromise) {
        paymentTableReadyPromise = pool.query(CREATE_PAYMENT_TRANSACTIONS_TABLE_SQL);
    }

    return paymentTableReadyPromise;
}

function serializeJson(value) {
    return JSON.stringify(value || null);
}

function parseJson(value) {
    if (!value) return null;

    try {
        return JSON.parse(value);
    } catch (err) {
        return null;
    }
}

function mapPaymentTransaction(row) {
    if (!row) return null;

    return {
        ...row,
        cart_snapshot: parseJson(row.cart_snapshot),
        response_payload: parseJson(row.response_payload)
    };
}

async function createPaymentTransaction({
    userId,
    razorpayOrderId,
    amount,
    currency = 'INR',
    paymentMethod,
    deliveryAddress,
    cartSnapshot,
    responsePayload
}) {
    await ensurePaymentTable();

    const [result] = await pool.query(
        `INSERT INTO payment_transactions
         (user_id, razorpay_order_id, amount, currency, payment_method, delivery_address, cart_snapshot, response_payload)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            userId,
            razorpayOrderId,
            amount,
            currency,
            paymentMethod,
            deliveryAddress || null,
            serializeJson(cartSnapshot),
            serializeJson(responsePayload)
        ]
    );

    return result.insertId;
}

async function getPaymentTransactionByRazorpayOrderId(razorpayOrderId) {
    await ensurePaymentTable();

    const [rows] = await pool.query(
        `SELECT *
         FROM payment_transactions
         WHERE razorpay_order_id = ?
         LIMIT 1`,
        [razorpayOrderId]
    );

    if (!rows.length) {
        return null;
    }

    return mapPaymentTransaction(rows[0]);
}

async function recordPaymentTransactionResponse(
    razorpayOrderId,
    {
        razorpayPaymentId,
        razorpaySignature,
        responsePayload,
        errorMessage = null
    }
) {
    await ensurePaymentTable();

    await pool.query(
        `UPDATE payment_transactions
         SET razorpay_payment_id = ?,
             razorpay_signature = ?,
             response_payload = ?,
             error_message = ?
         WHERE razorpay_order_id = ?`,
        [
            razorpayPaymentId || null,
            razorpaySignature || null,
            serializeJson(responsePayload),
            errorMessage,
            razorpayOrderId
        ]
    );
}

async function markPaymentTransactionPaid(
    razorpayOrderId,
    {
        appOrderId,
        razorpayPaymentId,
        razorpaySignature,
        responsePayload
    }
) {
    await ensurePaymentTable();

    await pool.query(
        `UPDATE payment_transactions
         SET order_id = ?,
             razorpay_payment_id = ?,
             razorpay_signature = ?,
             status = 'PAID',
             response_payload = ?,
             error_message = NULL
         WHERE razorpay_order_id = ?`,
        [
            appOrderId,
            razorpayPaymentId || null,
            razorpaySignature || null,
            serializeJson(responsePayload),
            razorpayOrderId
        ]
    );
}

async function markPaymentTransactionFailed(
    razorpayOrderId,
    {
        razorpayPaymentId,
        razorpaySignature,
        responsePayload,
        errorMessage
    }
) {
    await ensurePaymentTable();

    await pool.query(
        `UPDATE payment_transactions
         SET razorpay_payment_id = ?,
             razorpay_signature = ?,
             status = 'FAILED',
             response_payload = ?,
             error_message = ?
         WHERE razorpay_order_id = ?`,
        [
            razorpayPaymentId || null,
            razorpaySignature || null,
            serializeJson(responsePayload),
            errorMessage || 'Payment verification failed',
            razorpayOrderId
        ]
    );
}

module.exports = {
    createPaymentTransaction,
    getPaymentTransactionByRazorpayOrderId,
    recordPaymentTransactionResponse,
    markPaymentTransactionPaid,
    markPaymentTransactionFailed
};
