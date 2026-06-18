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

async function loadReview(orderId) {
    try {
        const res = await fetch('/api/reviews/order/' + orderId, {
            credentials: 'include'
        });

        const data = await res.json();

        if (res.ok && data.status === 'success') {
            return data.review || null;
        }

        return null;
    } catch (err) {
        console.error('Review fetch error:', err);
        return null;
    }
}

async function submitReview(orderId) {
    const ratingEl = document.getElementById('reviewRating');
    const commentEl = document.getElementById('reviewComment');

    const rating = ratingEl ? ratingEl.value : '';
    const comment = commentEl ? commentEl.value.trim() : '';

    if (!rating) {
        showToast('Please select a rating', 'info');
        return;
    }

    try {
        const res = await fetch('/api/reviews', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                orderId,
                rating,
                comment
            })
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to submit review');
        }

        if (window.addNotification) {
            addNotification(
                'Review submitted',
                'Thanks for sharing your feedback!',
                'success'
            );
        }

        showToast('Review submitted successfully!', 'success');
        setTimeout(() => {
            window.location.reload();
        }, 800);
    } catch (err) {
        console.error(err);
        showToast(err.message || 'Failed to submit review', 'error');
    }
}

function renderOrder(order, existingReview) {
    var root = document.getElementById('orderDetailsRoot');
    if (!root) return;

    var itemsSubtotal = 0;
    if (order.items && order.items.length) {
        itemsSubtotal = order.items.reduce(function(sum, item) {
            return sum + Number(item.subtotal || 0);
        }, 0);
    }

    var deliveryFee = Number(order.delivery_fee || 0);
    var tax = Math.max(0, Number(order.total_amount || 0) - itemsSubtotal - deliveryFee);

    var itemsHtml = '';
    if (order.items && order.items.length) {
        itemsHtml = order.items.map(function(item) {
            return `
                <div class="order-item">
                    <div>
                        <div class="order-item-name">${item.food_name}</div>
                        <div class="order-item-meta">
                            Qty: ${item.quantity} · ${item.category_name || 'Food Item'}
                        </div>
                    </div>
                    <div class="order-item-price">${formatINR(item.subtotal)}</div>
                </div>
            `;
        }).join('');
    } else {
        itemsHtml = '<div class="order-item-meta">No items found.</div>';
    }

    var timelineHtml = '';
    if (order.timeline && order.timeline.length) {
        timelineHtml = order.timeline.map(function(step) {
            return `
                <div class="timeline-item">
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                        <div class="timeline-status">${step.status}</div>
                        <div class="timeline-note">${step.note || 'Status updated'}</div>
                        <div class="timeline-date">${formatDateTime(step.created_at)}</div>
                    </div>
                </div>
            `;
        }).join('');
    } else {
        timelineHtml = '<div class="timeline-note">No timeline updates available.</div>';
    }

    let reviewHtml = '';
    if (existingReview) {
        reviewHtml = `
            <div class="order-card-box" style="margin-top:24px;">
                <h2 class="timeline-title">Your Review</h2>
                <p><strong>Rating:</strong> ${existingReview.rating}/5</p>
                <p><strong>Comment:</strong> ${existingReview.comment || 'No comment'}</p>
                <p style="color:#64748b;">Submitted on ${formatDateTime(existingReview.created_at)}</p>
            </div>
        `;
    } else {
        reviewHtml = `
            <div class="order-card-box" style="margin-top:24px;">
                <h2 class="timeline-title">Write a Review</h2>
                <div style="display:flex; flex-direction:column; gap:12px;">
                    <select id="reviewRating" style="padding:12px; border:1px solid #dbe2ea; border-radius:12px;">
                        <option value="">Select rating</option>
                        <option value="5">5 - Excellent</option>
                        <option value="4">4 - Very Good</option>
                        <option value="3">3 - Good</option>
                        <option value="2">2 - Average</option>
                        <option value="1">1 - Poor</option>
                    </select>
                    <textarea id="reviewComment" rows="4" placeholder="Write your review..." style="padding:12px; border:1px solid #dbe2ea; border-radius:12px;"></textarea>
                    <button id="submitReviewBtn" style="padding:12px 18px; border:none; border-radius:999px; background:#0f766e; color:white; font-weight:700; cursor:pointer; width:fit-content;">
                        Submit Review
                    </button>
                </div>
            </div>
        `;
    }

    root.className = '';
    root.innerHTML = `
        <div class="order-details-page">
            <div>
                <div class="order-card-box">
                    <h1 class="order-page-title">Order #${order.id}</h1>
                    <div class="order-page-subtitle">
                        ${order.restaurant_name || 'Swadify'} · Placed on ${formatDateTime(order.created_at)}
                    </div>

                    <div style="display:flex; gap:12px; flex-wrap:wrap; margin-bottom:18px;">
                        <a href="/invoice.html?orderId=${order.id}" style="padding:10px 16px; border-radius:999px; background:#0f766e; color:white; text-decoration:none; font-weight:700;">
                            View Invoice
                        </a>
                    </div>

                    <div class="order-meta-grid">
                        <div class="meta-card">
                            <div class="meta-label">Order Status</div>
                            <div class="meta-value">${order.status || '-'}</div>
                        </div>

                        <div class="meta-card">
                            <div class="meta-label">Payment Status</div>
                            <div class="meta-value">${order.payment_status || '-'}</div>
                        </div>

                        <div class="meta-card">
                            <div class="meta-label">Payment Method</div>
                            <div class="meta-value">${order.payment_method || '-'}</div>
                        </div>

                        <div class="meta-card">
                            <div class="meta-label">Restaurant</div>
                            <div class="meta-value">${order.restaurant_name || 'Swadify'}</div>
                        </div>
                    </div>

                    <h2 class="items-title">Items</h2>
                    <div class="order-items-list">
                        ${itemsHtml}
                    </div>
                </div>

                <div class="order-card-box" style="margin-top:24px;">
                    <h2 class="timeline-title">Status Timeline</h2>
                    <div class="timeline-list">
                        ${timelineHtml}
                    </div>
                </div>

                ${reviewHtml}
            </div>

            <div>
                <div class="order-side-box">
                    <h3 class="side-title">Bill Summary</h3>

                    <div class="side-row">
                        <span>Items Total</span>
                        <span>${formatINR(itemsSubtotal)}</span>
                    </div>

                    <div class="side-row">
                        <span>Delivery Fee</span>
                        <span>${formatINR(deliveryFee)}</span>
                    </div>

                    <div class="side-row">
                        <span>Tax / Charges</span>
                        <span>${formatINR(tax)}</span>
                    </div>

                    <div class="side-row total">
                        <span>Total Paid</span>
                        <span>${formatINR(order.total_amount)}</span>
                    </div>

                    <div class="address-box">
                        <strong>Delivery Address</strong><br />
                        ${order.delivery_address || 'No address available'}
                    </div>
                </div>
            </div>
        </div>
    `;

    if (!existingReview) {
        const btn = document.getElementById('submitReviewBtn');
        if (btn) {
            btn.addEventListener('click', function() {
                submitReview(order.id);
            });
        }
    }
}

async function loadOrderDetails() {
    var root = document.getElementById('orderDetailsRoot');
    var params = new URLSearchParams(window.location.search);
    var orderId = params.get('orderId');

    if (!orderId) {
        if (root) {
            root.className = 'error-text';
            root.textContent = 'Invalid order id.';
        }
        return;
    }

    try {
        var res = await fetch('/api/orders/' + orderId, {
            credentials: 'include'
        });

        if (res.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        var data = await res.json();

        if (!res.ok || data.status !== 'success' || !data.order) {
            throw new Error(data.message || 'Failed to load order details');
        }

        const existingReview = await loadReview(orderId);
        renderOrder(data.order, existingReview);
    } catch (err) {
        console.error(err);
        if (root) {
            root.className = 'error-text';
            root.textContent = err.message || 'Failed to load order details.';
        }
        showToast(err.message || 'Failed to load order details.', 'error');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    updateCartSummary();
    loadOrderDetails();
});