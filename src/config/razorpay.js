require('dotenv').config();
const Razorpay = require('razorpay');

const razorpayKeyId = process.env.RAZORPAY_KEY_ID || '';
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET || '';
const isRazorpayConfigured = Boolean(razorpayKeyId && razorpayKeySecret);

if (!isRazorpayConfigured) {
    console.warn(
        'Razorpay credentials are missing. Payment APIs will stay unavailable until RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are configured.'
    );
}

const razorpay = isRazorpayConfigured
    ? new Razorpay({
        key_id: razorpayKeyId,
        key_secret: razorpayKeySecret
    })
    : null;

module.exports = {
    razorpay,
    razorpayKeyId,
    isRazorpayConfigured
};
