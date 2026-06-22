function formatINR(amount) {
    var num = Number(amount) || 0;
    return num.toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    });
}

function formatDateTime(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function statusClass(status) {
    if (!status) return '';
    var s = String(status).toUpperCase();

    if (s === 'PENDING') return 'status-pending';
    if (s === 'PAID') return 'status-delivered';
    if (s === 'CONFIRMED' || s === 'PREPARING' || s === 'OUT_FOR_DELIVERY') {
        return 'status-confirmed';
    }
    if (s === 'DELIVERED') return 'status-delivered';
    if (s === 'CANCELLED' || s === 'FAILED') return 'status-cancelled';

    return '';
}

function loadCart() {
    try {
        var raw = localStorage.getItem('swadify_cart');
        if (!raw) return { items: [] };
        var parsed = JSON.parse(raw);
        if (!parsed.items) parsed.items = [];
        return parsed;
    } catch (e) {
        return { items: [] };
    }
}

function updateCartSummary() {
    var cartSummary = document.getElementById('cartSummary');
    if (!cartSummary) return;

    try {
        var cart = loadCart();
        var items = cart.items || [];

        var count = items.reduce(function(sum, item) {
            return sum + (Number(item.quantity) || 1);
        }, 0);

        var total = items.reduce(function(sum, item) {
            return sum + ((Number(item.price) || 0) * (Number(item.quantity) || 1));
        }, 0);

        cartSummary.textContent =
            'Cart · ' +
            count +
            ' item' +
            (count !== 1 ? 's' : '') +
            ' · ' +
            formatINR(total);
    } catch (e) {
        cartSummary.textContent = 'Cart · 0 items · ₹0';
    }
}

function renderOrders(orders) {
    var container = document.getElementById('ordersContainer');
    if (!container) return;

    container.innerHTML = '';

    if (!orders || !orders.length) {
        container.innerHTML =
            '<span class="text-subtle">You have not placed any orders yet. Start by ordering your favourite Indian food.</span>';
        return;
    }

    orders.forEach(function(order) {
        var card = document.createElement('div');
        card.className = 'order-card';
        card.style.cursor = 'pointer';

        var itemsHtml = '';
        if (order.items && order.items.length) {
            itemsHtml =
                '<div class="order-items">' +
                order.items
                .map(function(it) {
                    return (
                        '<div class="order-item-row">' +
                        '<span class="order-item-name">' +
                        it.food_name +
                        ' <span class="order-item-qty">× ' + it.quantity + '</span>' +
                        '</span>' +
                        '<span>' + formatINR(it.subtotal) + '</span>' +
                        '</div>'
                    );
                })
                .join('') +
                '</div>';
        }

        var statusCls = statusClass(order.status);
        var payCls = statusClass(order.payment_status);

        card.innerHTML =
            '<div class="order-header-row">' +
            '<div>' +
            '<div class="order-id">Order #' + order.id + '</div>' +
            '<div class="order-meta">' + formatDateTime(order.created_at) + '</div>' +
            '</div>' +
            '<div class="order-status-row">' +
            '<span class="order-pill ' + statusCls + '">Status: ' + order.status + '</span>' +
            '<span class="order-pill ' + payCls + '">Payment: ' + order.payment_status + '</span>' +
            '</div>' +
            '</div>' +
            itemsHtml +
            '<div class="order-total">Total: ' + formatINR(order.total_amount) + '</div>';

        card.addEventListener('click', function() {
            window.location.href = '/order-details.html?orderId=' + order.id;
        });

        container.appendChild(card);
    });
}

async function fetchCurrentUser() {
    try {
        var res = await fetch('/api/auth/me', { credentials: 'include' });

        if (res.status === 401) {
            window.location.href = '/login.html';
            return null;
        }

        var data = await res.json();

        if (!res.ok || data.status !== 'success') {
            return null;
        }

        return data.user;
    } catch (err) {
        console.error(err);
        return null;
    }
}

async function fetchMyOrders() {
    try {
        var res = await fetch('/api/orders/my', { credentials: 'include' });

        if (res.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        var data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to load orders');
        }

        renderOrders(data.orders);
    } catch (err) {
        console.error(err);
        var container = document.getElementById('ordersContainer');
        if (container) {
            container.innerHTML =
                '<span class="text-subtle">Failed to load orders. Please refresh.</span>';
        }
    }
}

async function clearOrderHistory() {
    const confirmed = confirm('Are you sure you want to clear all order history? This cannot be undone.');
    if (!confirmed) return;

    try {
        const res = await fetch('/api/orders/clear/all', {
            method: 'DELETE',
            credentials: 'include'
        });

        if (res.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to clear order history');
        }

        alert('Order history cleared successfully.');
        renderOrders([]);
    } catch (err) {
        console.error(err);
        alert(err.message || 'Failed to clear order history');
    }
}

async function initDashboard() {
    var subtitle = document.getElementById('dashboardSubtitle');
    if (subtitle) subtitle.textContent = 'Loading your orders...';

    var user = await fetchCurrentUser();
    if (!user) return;

    if (subtitle) {
        subtitle.textContent =
            'Hi ' +
            user.name +
            ', here is your complete order history and current order status.';
    }

    fetchMyOrders();
}

document.addEventListener('DOMContentLoaded', function() {
    var clearHistoryBtn = document.getElementById('clearHistoryBtn');
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', clearOrderHistory);
    }

    updateCartSummary();
    initDashboard();
});
