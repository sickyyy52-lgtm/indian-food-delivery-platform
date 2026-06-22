let allOrders = [];

function formatINR(amount) {
    const num = Number(amount) || 0;
    return num.toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    });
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

function getBadgeClass(status) {
    const s = String(status || '').toUpperCase();

    if (s === 'PENDING') return 'pending';
    if (s === 'PAID') return 'delivered';
    if (s === 'CONFIRMED' || s === 'PREPARING' || s === 'OUT_FOR_DELIVERY') return 'confirmed';
    if (s === 'DELIVERED') return 'delivered';
    if (s === 'CANCELLED' || s === 'FAILED') return 'cancelled';

    return 'pending';
}

function renderOrders(orders) {
    const container = document.getElementById('adminOrdersContainer');
    if (!container) return;

    if (!orders || !orders.length) {
        container.innerHTML = `<div class="empty-admin">No orders found.</div>`;
        return;
    }

    container.innerHTML = orders.map(order => {
        const itemsHtml = (order.items || []).map(item => `
            <div class="admin-item-row">
                <span>${item.food_name} × ${item.quantity}</span>
                <strong>${formatINR(item.subtotal)}</strong>
            </div>
        `).join('');

        return `
            <div class="admin-order-card">
                <div class="admin-order-top">
                    <div>
                        <div class="admin-order-id">Order #${order.id}</div>
                        <div class="admin-order-meta">${formatDateTime(order.created_at)}</div>
                    </div>

                    <div class="admin-order-badges">
                        <span class="badge ${getBadgeClass(order.status)}">${order.status}</span>
                        <span class="badge ${getBadgeClass(order.payment_status)}">${order.payment_status}</span>
                    </div>
                </div>

                <div class="admin-order-grid">
                    <div class="admin-info-box">
                        <div class="admin-info-label">Customer</div>
                        <div class="admin-info-value">${order.user_name || 'N/A'}</div>
                    </div>

                    <div class="admin-info-box">
                        <div class="admin-info-label">Restaurant</div>
                        <div class="admin-info-value">${order.restaurant_name || 'N/A'}</div>
                    </div>

                    <div class="admin-info-box">
                        <div class="admin-info-label">Total</div>
                        <div class="admin-info-value">${formatINR(order.total_amount)}</div>
                    </div>

                    <div class="admin-info-box">
                        <div class="admin-info-label">Payment Method</div>
                        <div class="admin-info-value">${order.payment_method || 'COD'}</div>
                    </div>

                    <div class="admin-info-box">
                        <div class="admin-info-label">Phone</div>
                        <div class="admin-info-value">${order.user_phone || 'N/A'}</div>
                    </div>

                    <div class="admin-info-box">
                        <div class="admin-info-label">Address</div>
                        <div class="admin-info-value">${order.delivery_address || 'N/A'}</div>
                    </div>
                </div>

                <div class="admin-items-list">
                    ${itemsHtml}
                </div>

                <div class="admin-order-actions">
                    <select class="status-select" data-order-id="${order.id}">
                        <option value="PENDING" ${order.status === 'PENDING' ? 'selected' : ''}>Pending</option>
                        <option value="CONFIRMED" ${order.status === 'CONFIRMED' ? 'selected' : ''}>Confirmed</option>
                        <option value="PREPARING" ${order.status === 'PREPARING' ? 'selected' : ''}>Preparing</option>
                        <option value="OUT_FOR_DELIVERY" ${order.status === 'OUT_FOR_DELIVERY' ? 'selected' : ''}>Out for Delivery</option>
                        <option value="DELIVERED" ${order.status === 'DELIVERED' ? 'selected' : ''}>Delivered</option>
                        <option value="CANCELLED" ${order.status === 'CANCELLED' ? 'selected' : ''}>Cancelled</option>
                    </select>

                    <button class="update-btn" data-order-id="${order.id}">Update Status</button>
                </div>
            </div>
        `;
    }).join('');
}

function applyFilter() {
    const statusFilter = document.getElementById('statusFilter');
    const value = statusFilter ? statusFilter.value : '';

    if (!value) {
        renderOrders(allOrders);
        return;
    }

    const filtered = allOrders.filter(order => String(order.status).toUpperCase() === value);
    renderOrders(filtered);
}

async function fetchAllOrders() {
    const container = document.getElementById('adminOrdersContainer');

    try {
        const res = await fetch('/api/orders/admin/all', {
            credentials: 'include'
        });

        if (res.status === 401) {
            showToast('Please log in as admin.', 'error');
            window.location.href = '/login.html';
            return;
        }

        if (res.status === 403) {
            showToast('Admin access required.', 'error');
            window.location.href = '/';
            return;
        }

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to load admin orders');
        }

        allOrders = data.orders || [];
        renderOrders(allOrders);
    } catch (err) {
        console.error(err);
        if (container) {
            container.innerHTML = `<div class="empty-admin">Failed to load orders.</div>`;
        }
        showToast('Failed to load admin orders', 'error');
    }
}

async function updateOrderStatus(orderId, status) {
    try {
        const res = await fetch(`/api/orders/${orderId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                status,
                note: `Status updated to ${status} by admin`
            })
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to update status');
        }

        showToast('Order status updated successfully.', 'success');
        fetchAllOrders();
    } catch (err) {
        console.error(err);
        showToast(err.message || 'Failed to update order status', 'error');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const statusFilter = document.getElementById('statusFilter');
    const logoutBtn = document.getElementById('logoutBtn');
    const container = document.getElementById('adminOrdersContainer');

    if (statusFilter) {
        statusFilter.addEventListener('change', applyFilter);
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function() {
            try {
                await fetch('/api/auth/logout', {
                    method: 'POST',
                    credentials: 'include'
                });
            } catch (e) {}

            window.location.href = '/login.html';
        });
    }

    if (container) {
        container.addEventListener('click', function(e) {
            const btn = e.target.closest('.update-btn');
            if (!btn) return;

            const orderId = btn.dataset.orderId;
            const select = document.querySelector(`.status-select[data-order-id="${orderId}"]`);
            const status = select ? select.value : null;

            if (!orderId || !status) return;

            updateOrderStatus(orderId, status);
        });
    }

    fetchAllOrders();
});
