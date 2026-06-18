function formatINR(amount) {
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN');
}

function formatDateTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

async function loadInvoice() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');

    if (!orderId) {
        document.getElementById('invoiceCard').innerHTML =
            '<div style="padding:40px; text-align:center; color:red;">Invalid order ID</div>';
        return;
    }

    try {
        const userRes = await fetch('/api/auth/me', {
            credentials: 'include'
        });

        if (userRes.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        const userData = await userRes.json();

        const orderRes = await fetch('/api/orders/' + orderId, {
            credentials: 'include'
        });

        const orderData = await orderRes.json();

        if (!orderRes.ok || orderData.status !== 'success' || !orderData.order) {
            throw new Error(orderData.message || 'Failed to load invoice');
        }

        const user = userData.user || {};
        const order = orderData.order;

        const itemsTotal = (order.items || []).reduce((sum, item) => sum + Number(item.subtotal || 0), 0);
        const deliveryFee = Number(order.delivery_fee || 0);
        const grandTotal = Number(order.total_amount || 0);
        const tax = Math.max(0, grandTotal - itemsTotal - deliveryFee);

        document.getElementById('invoiceOrderId').textContent = 'Order #' + order.id;
        document.getElementById('invoiceDate').textContent = 'Date: ' + formatDateTime(order.created_at);

        document.getElementById('invoiceCustomerInfo').innerHTML = `
            <strong>${user.name || 'Customer'}</strong><br>
            ${user.email || '-'}<br>
            ${user.phone || '-'}<br><br>
            <strong>Address:</strong><br>
            ${order.delivery_address || user.address || '-'}
        `;

        document.getElementById('invoiceOrderInfo').innerHTML = `
            <strong>Restaurant:</strong> ${order.restaurant_name || 'Swadify'}<br>
            <strong>Payment Method:</strong> ${order.payment_method || '-'}<br>
            <strong>Payment Status:</strong> ${order.payment_status || '-'}<br>
            <strong>Order Status:</strong> ${order.status || '-'}
        `;

        const itemsBody = document.getElementById('invoiceItemsBody');
        if (order.items && order.items.length) {
            itemsBody.innerHTML = order.items.map(item => `
                <tr>
                    <td>${item.food_name}</td>
                    <td>${item.quantity}</td>
                    <td>${formatINR(item.unit_price)}</td>
                    <td>${formatINR(item.subtotal)}</td>
                </tr>
            `).join('');
        } else {
            itemsBody.innerHTML = '<tr><td colspan="4">No items found</td></tr>';
        }

        document.getElementById('invoiceItemsTotal').textContent = formatINR(itemsTotal);
        document.getElementById('invoiceDeliveryFee').textContent = formatINR(deliveryFee);
        document.getElementById('invoiceTax').textContent = formatINR(tax);
        document.getElementById('invoiceGrandTotal').textContent = formatINR(grandTotal);
    } catch (err) {
        console.error(err);
        document.getElementById('invoiceCard').innerHTML =
            `<div style="padding:40px; text-align:center; color:red;">${err.message || 'Failed to load invoice'}</div>`;
    }
}

document.addEventListener('DOMContentLoaded', loadInvoice);