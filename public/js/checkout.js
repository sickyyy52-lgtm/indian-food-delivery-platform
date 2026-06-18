const CART_KEY = 'swadify_cart';
const PLACEHOLDER_IMAGE = '/images/foods/default-food.jpg';

function loadCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        if (!raw) return { items: [] };
        const parsed = JSON.parse(raw);
        if (!parsed.items) parsed.items = [];
        return parsed;
    } catch (e) {
        return { items: [] };
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatINR(amount) {
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN');
}

function getSafeImage(imageUrl) {
    if (!imageUrl || imageUrl === 'null' || imageUrl === 'undefined') {
        return PLACEHOLDER_IMAGE;
    }
    return imageUrl;
}

function calculateTotals(cart) {
    const subtotal = cart.items.reduce((sum, item) => {
        return sum + (Number(item.price) || 0) * (Number(item.quantity) || 1);
    }, 0);

    const deliveryFee = cart.items.length > 0 ? 29 : 0;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + tax;

    return { subtotal, deliveryFee, tax, total };
}

function hasMixedRestaurants(cart) {
    if (!cart.items || cart.items.length <= 1) return false;
    const firstRestaurantId = String(cart.items[0].restaurant_id || '');
    if (!firstRestaurantId) return false;
    return cart.items.some(item => String(item.restaurant_id || '') !== firstRestaurantId);
}

function renderCheckout() {
    const cart = loadCart();
    const itemsContainer = document.getElementById('checkoutItems');

    if (!itemsContainer) return;

    if (!cart.items || cart.items.length === 0) {
        itemsContainer.innerHTML = `
            <div class="checkout-empty">
                <h3>Your cart is empty</h3>
                <p>Add some delicious items before checkout.</p>
                <a href="/products.html" class="place-order-btn" style="display:inline-block;text-decoration:none;width:auto;padding:12px 24px;">
                    Browse Menu
                </a>
            </div>
        `;
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        if (placeOrderBtn) placeOrderBtn.disabled = true;
        updateSummary();
        return;
    }

    let html = '';

    cart.items.forEach(item => {
        const quantity = Number(item.quantity) || 1;
        const itemTotal = (Number(item.price) || 0) * quantity;

        html += `
            <div class="checkout-item">
                <div class="checkout-item-image">
                    <img src="${getSafeImage(item.image_url)}" alt="${item.name}" onerror="this.src='${PLACEHOLDER_IMAGE}'" />
                </div>
                <div class="checkout-item-info">
                    <div class="checkout-item-name">${item.name}</div>
                    <div class="checkout-item-meta">Qty: ${quantity}</div>
                </div>
                <div class="checkout-item-price">${formatINR(itemTotal)}</div>
            </div>
        `;
    });

    itemsContainer.innerHTML = html;
    updateSummary();
}

function updateSummary() {
    const cart = loadCart();
    const { subtotal, deliveryFee, tax, total } = calculateTotals(cart);

    const subtotalEl = document.getElementById('checkoutSubtotal');
    const deliveryFeeEl = document.getElementById('checkoutDeliveryFee');
    const taxEl = document.getElementById('checkoutTax');
    const totalEl = document.getElementById('checkoutTotal');

    if (subtotalEl) subtotalEl.textContent = formatINR(subtotal);
    if (deliveryFeeEl) deliveryFeeEl.textContent = formatINR(deliveryFee);
    if (taxEl) taxEl.textContent = formatINR(tax);
    if (totalEl) totalEl.textContent = formatINR(total);
}

async function placeOrder() {
    const cart = loadCart();
    const addressInput = document.getElementById('deliveryAddress');
    const addressError = document.getElementById('addressError');
    const checkoutError = document.getElementById('checkoutError');
    const placeOrderBtn = document.getElementById('placeOrderBtn');

    if (addressError) addressError.style.display = 'none';
    if (checkoutError) checkoutError.style.display = 'none';

    if (!cart.items || cart.items.length === 0) {
        if (checkoutError) {
            checkoutError.textContent = 'Your cart is empty.';
            checkoutError.style.display = 'block';
        }
        showToast('Your cart is empty.', 'error');
        return;
    }

    if (hasMixedRestaurants(cart)) {
        if (checkoutError) {
            checkoutError.textContent = 'Your cart contains items from multiple restaurants. Please keep items from only one restaurant.';
            checkoutError.style.display = 'block';
        }
        showToast('Your cart contains items from multiple restaurants.', 'error');
        return;
    }

    const deliveryAddress = addressInput ? addressInput.value.trim() : '';
    if (!deliveryAddress) {
        if (addressError) addressError.style.display = 'block';
        showToast('Please enter delivery address.', 'info');
        return;
    }

    const paymentMethodEl = document.querySelector('input[name="paymentMethod"]:checked');
    const paymentMethod = paymentMethodEl ? paymentMethodEl.value : 'COD';

    const items = cart.items.map(item => ({
        foodItemId: item.id,
        quantity: Number(item.quantity) || 1
    }));

    try {
        if (placeOrderBtn) {
            placeOrderBtn.disabled = true;
            placeOrderBtn.textContent = 'Placing Order...';
        }

        const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                items,
                deliveryAddress,
                paymentMethod
            })
        });

        if (res.status === 401) {
            showToast('Please log in to place your order.', 'error');
            window.location.href = '/login.html';
            return;
        }

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to place order');
        }

        saveCart({ items: [] });

        if (window.addNotification) {
            addNotification(
                'Order placed',
                `Your order #${data.orderId} has been placed successfully.`,
                'success'
            );
        }

        const successUrl = `/order-success.html?orderId=${encodeURIComponent(data.orderId)}&total=${encodeURIComponent(data.total_amount)}&paymentMethod=${encodeURIComponent(paymentMethod)}`;
        window.location.href = successUrl;
    } catch (err) {
        console.error('Checkout error:', err);
        if (checkoutError) {
            checkoutError.textContent = err.message || 'Failed to place order';
            checkoutError.style.display = 'block';
        }
        showToast(err.message || 'Failed to place order', 'error');
    } finally {
        if (placeOrderBtn) {
            placeOrderBtn.disabled = false;
            placeOrderBtn.textContent = 'Place Order';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderCheckout();
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    if (placeOrderBtn) placeOrderBtn.addEventListener('click', placeOrder);
});