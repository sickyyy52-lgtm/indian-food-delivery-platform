let ordersStatusChartInstance = null;
let platformSummaryChartInstance = null;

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

function renderStats(stats) {
    document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
    document.getElementById('totalRestaurants').textContent = stats.totalRestaurants || 0;
    document.getElementById('totalFoods').textContent = stats.totalFoods || 0;
    document.getElementById('totalOrders').textContent = stats.totalOrders || 0;
    document.getElementById('pendingOrders').textContent = stats.pendingOrders || 0;
    document.getElementById('totalRevenue').textContent = formatINR(stats.totalRevenue || 0);
}

function renderRecentOrders(orders) {
    const container = document.getElementById('recentOrders');
    if (!container) return;

    if (!orders || !orders.length) {
        container.innerHTML = '<div class="empty-state">No recent orders found.</div>';
        return;
    }

    container.innerHTML = orders.map(order => `
        <div class="recent-order-card">
            <div class="recent-order-top">
                <div>
                    <div class="recent-order-id">Order #${order.id}</div>
                    <div class="recent-order-meta">${order.user_name || 'Unknown User'} · ${order.restaurant_name || 'Unknown Restaurant'}</div>
                </div>
                <div class="recent-order-meta">${formatDateTime(order.created_at)}</div>
            </div>
            <div class="recent-order-meta">Status: ${order.status} · Payment: ${order.payment_status}</div>
            <div class="recent-order-total">${formatINR(order.total_amount)}</div>
        </div>
    `).join('');
}

function renderOrderStatusChart(statusData) {
    const ctx = document.getElementById('ordersStatusChart');
    if (!ctx) return;

    const labels = statusData.map(item => item.status);
    const values = statusData.map(item => Number(item.count) || 0);

    if (ordersStatusChartInstance) {
        ordersStatusChartInstance.destroy();
    }

    ordersStatusChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    '#f59e0b',
                    '#3b82f6',
                    '#8b5cf6',
                    '#10b981',
                    '#14b8a6',
                    '#ef4444'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function renderPlatformSummaryChart(stats) {
    const ctx = document.getElementById('platformSummaryChart');
    if (!ctx) return;

    const labels = ['Users', 'Restaurants', 'Menu Items', 'Orders'];
    const values = [
        Number(stats.totalUsers || 0),
        Number(stats.totalRestaurants || 0),
        Number(stats.totalFoods || 0),
        Number(stats.totalOrders || 0)
    ];

    if (platformSummaryChartInstance) {
        platformSummaryChartInstance.destroy();
    }

    platformSummaryChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Count',
                data: values,
                backgroundColor: ['#0f766e', '#1d4ed8', '#8b5cf6', '#f59e0b'],
                borderRadius: 10
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

async function loadAdminDashboard() {
    try {
        const res = await fetch('/api/admin/dashboard', {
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
            throw new Error(data.message || 'Failed to load admin dashboard');
        }

        renderStats(data.stats || {});
        renderRecentOrders(data.recentOrders || []);
        renderOrderStatusChart((data.charts && data.charts.orderStatus) || []);
        renderPlatformSummaryChart(data.stats || {});
    } catch (err) {
        console.error('Admin dashboard error:', err);

        const container = document.getElementById('recentOrders');
        if (container) {
            container.innerHTML = '<div class="empty-state">Failed to load dashboard data.</div>';
        }

        showToast(err.message || 'Failed to load admin dashboard', 'error');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const logoutBtn = document.getElementById('logoutBtn');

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

    loadAdminDashboard();
});