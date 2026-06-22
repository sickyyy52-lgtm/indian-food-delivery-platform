const PAYMENT_STORAGE_KEY = 'swadify_last_payment';

function formatINR(amount) {
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN');
}

function loadStoredPayment() {
    try {
        const raw = sessionStorage.getItem(PAYMENT_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (err) {
        return null;
    }
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = value;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const storedPayment = loadStoredPayment() || {};

    const orderId = params.get('orderId') || storedPayment.appOrderId || '-';
    const total = params.get('total') || storedPayment.totalAmount || '0';
    const paymentMethod =
        params.get('paymentMethod') || storedPayment.paymentMethod || 'COD';
    const paymentId = storedPayment.razorpayPaymentId || '-';
    const gatewayOrderId = storedPayment.razorpayOrderId || '-';

    setText('successOrderId', orderId === '-' ? '-' : `#${orderId}`);
    setText('successPaymentMethod', paymentMethod);
    setText('successTotal', formatINR(total));
    setText('successPaymentId', paymentId);
    setText('successGatewayOrderId', gatewayOrderId);

    const viewOrderLink = document.getElementById('viewOrderLink');
    if (viewOrderLink && orderId !== '-') {
        viewOrderLink.href = `/order-details.html?orderId=${encodeURIComponent(
            orderId
        )}`;
    }
});
