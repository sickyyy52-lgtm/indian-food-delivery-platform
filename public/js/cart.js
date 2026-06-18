console.log('🔥 Cart.js loaded');

const CART_KEY = 'swadify_cart';
const SAVED_KEY = 'swadify_saved_items';
const PLACEHOLDER_IMAGE = '/images/foods/default-food.jpg';

function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY)) || { items: [] };
        return cart;
    } catch (err) {
        console.error('Error reading cart:', err);
        return { items: [] };
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function getSavedItems() {
    try {
        return JSON.parse(localStorage.getItem(SAVED_KEY)) || { items: [] };
    } catch (err) {
        console.error('Error reading saved items:', err);
        return { items: [] };
    }
}

function saveSavedItems(saved) {
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
}

function getSafeImage(imageUrl) {
    if (!imageUrl || imageUrl === 'null' || imageUrl === 'undefined') {
        return PLACEHOLDER_IMAGE;
    }
    return imageUrl;
}

function calculateCartTotals(cart) {
    const subtotal = cart.items.reduce((sum, item) => {
        return sum + (Number(item.price) || 0) * (Number(item.quantity) || 1);
    }, 0);

    const deliveryFee = cart.items.length > 0 ? 29 : 0;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + tax;

    return { subtotal, deliveryFee, tax, total };
}

function updateSummary() {
    const cart = getCart();
    const { subtotal, deliveryFee, tax, total } = calculateCartTotals(cart);

    const itemCount = cart.items.reduce((sum, item) => {
        return sum + (Number(item.quantity) || 1);
    }, 0);

    const subtotalEl = document.getElementById('subtotal');
    const deliveryFeeEl = document.getElementById('deliveryFee');
    const taxEl = document.getElementById('tax');
    const totalAmountEl = document.getElementById('totalAmount');
    const cartItemCountEl = document.getElementById('cartItemCount');

    if (subtotalEl) subtotalEl.textContent = `₹${subtotal}`;
    if (deliveryFeeEl) deliveryFeeEl.textContent = `₹${deliveryFee}`;
    if (taxEl) taxEl.textContent = `₹${tax}`;
    if (totalAmountEl) totalAmountEl.textContent = `₹${total}`;
    if (cartItemCountEl) cartItemCountEl.textContent = `${itemCount} item${itemCount !== 1 ? 's' : ''}`;
}

function renderCart() {
    const cart = getCart();
    const container = document.getElementById('cartContent');

    if (!container) {
        console.error('cartContent not found');
        return;
    }

    if (!cart.items || cart.items.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty</h3>
                <p>Add some delicious items to continue.</p>
                <a href="/products.html" class="checkout-btn" style="display:inline-block;text-decoration:none;text-align:center;width:auto;padding:12px 24px;">
                    Browse Menu
                </a>
            </div>
        `;
        updateSummary();
        return;
    }

    let html = '';

    cart.items.forEach(item => {
        const quantity = Number(item.quantity) || 1;
        const price = Number(item.price) || 0;
        const itemTotal = quantity * price;
        const imageUrl = getSafeImage(item.image_url);

        html += `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${imageUrl}" alt="${item.name || 'Food item'}" onerror="this.src='${PLACEHOLDER_IMAGE}'">
                </div>

                <div class="cart-item-details">
                    <div class="cart-item-header">
                        <div>
                            <h3 class="cart-item-title">${item.name || 'Unnamed Item'}</h3>
                            <div class="cart-item-meta">
                                <span>${item.restaurant_name || 'Swadify'}</span>
                            </div>
                        </div>
                        <div class="cart-item-price">₹${itemTotal}</div>
                    </div>

                    <div class="cart-item-actions">
                        <div class="quantity-control">
                            <button class="quantity-btn action-btn" data-action="decrease" data-id="${item.id}">−</button>
                            <span class="quantity-value">${quantity}</span>
                            <button class="quantity-btn action-btn" data-action="increase" data-id="${item.id}">+</button>
                        </div>

                        <div class="item-actions">
                            <button class="item-action-btn remove action-btn" data-action="remove" data-id="${item.id}">
                                🗑 Remove
                            </button>
                            <button class="item-action-btn action-btn" data-action="save" data-id="${item.id}">
                                ♡ Save for later
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    updateSummary();
}

function renderSavedItems() {
    const saved = getSavedItems();
    const section = document.getElementById('savedItemsSection');
    const grid = document.getElementById('savedItemsGrid');
    const countEl = document.getElementById('savedItemsCount');

    if (!section || !grid || !countEl) return;

    if (!saved.items || saved.items.length === 0) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    countEl.textContent = `${saved.items.length} item${saved.items.length !== 1 ? 's' : ''}`;

    let html = '';

    saved.items.forEach(item => {
        const imageUrl = getSafeImage(item.image_url);

        html += `
            <div class="saved-item-card">
                <div class="saved-item-image">
                    <img src="${imageUrl}" alt="${item.name || 'Saved item'}" onerror="this.src='${PLACEHOLDER_IMAGE}'">
                </div>
                <div class="saved-item-info">
                    <h4 class="saved-item-name">${item.name || 'Unnamed Item'}</h4>
                    <div class="saved-item-restaurant">${item.restaurant_name || 'Swadify'}</div>
                    <div class="saved-item-price">₹${item.price || 0}</div>
                    <div class="saved-item-actions">
                        <button class="move-to-cart-btn saved-action-btn" data-action="move-to-cart" data-id="${item.id}">
                            Move to cart
                        </button>
                        <button class="remove-saved-btn saved-action-btn" data-action="remove-saved" data-id="${item.id}">
                            Remove
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;
}

function increaseQuantity(id) {
    const cart = getCart();
    const item = cart.items.find(i => String(i.id) === String(id));

    if (item) {
        item.quantity = (Number(item.quantity) || 1) + 1;
        saveCart(cart);
        renderCart();
    }
}

function decreaseQuantity(id) {
    const cart = getCart();
    const item = cart.items.find(i => String(i.id) === String(id));

    if (item) {
        item.quantity = (Number(item.quantity) || 1) - 1;

        if (item.quantity <= 0) {
            cart.items = cart.items.filter(i => String(i.id) !== String(id));
        }

        saveCart(cart);
        renderCart();
    }
}

function removeItem(id) {
    const cart = getCart();
    cart.items = cart.items.filter(i => String(i.id) !== String(id));
    saveCart(cart);
    renderCart();
    showToast('Item removed from cart', 'info');
}

function saveForLater(id) {
    const cart = getCart();
    const saved = getSavedItems();

    const index = cart.items.findIndex(i => String(i.id) === String(id));
    if (index === -1) return;

    saved.items.push(cart.items[index]);
    cart.items.splice(index, 1);

    saveCart(cart);
    saveSavedItems(saved);

    renderCart();
    renderSavedItems();
    showToast('Item saved for later', 'success');
}

function moveToCart(id) {
    const cart = getCart();
    const saved = getSavedItems();

    const index = saved.items.findIndex(i => String(i.id) === String(id));
    if (index === -1) return;

    const item = saved.items[index];
    const existing = cart.items.find(i => String(i.id) === String(id));

    if (existing) {
        existing.quantity = (Number(existing.quantity) || 1) + (Number(item.quantity) || 1);
    } else {
        cart.items.push(item);
    }

    saved.items.splice(index, 1);

    saveCart(cart);
    saveSavedItems(saved);

    renderCart();
    renderSavedItems();
    showToast('Item moved to cart', 'success');
}

function removeSavedItem(id) {
    const saved = getSavedItems();
    saved.items = saved.items.filter(i => String(i.id) !== String(id));
    saveSavedItems(saved);
    renderSavedItems();
    showToast('Saved item removed', 'info');
}

function setupCartActions() {
    const cartContent = document.getElementById('cartContent');
    const savedItemsGrid = document.getElementById('savedItemsGrid');

    if (cartContent) {
        cartContent.addEventListener('click', (e) => {
            const button = e.target.closest('.action-btn');
            if (!button) return;

            const action = button.dataset.action;
            const id = button.dataset.id;

            if (!action || !id) return;

            if (action === 'increase') increaseQuantity(id);
            if (action === 'decrease') decreaseQuantity(id);
            if (action === 'remove') removeItem(id);
            if (action === 'save') saveForLater(id);
        });
    }

    if (savedItemsGrid) {
        savedItemsGrid.addEventListener('click', (e) => {
            const button = e.target.closest('.saved-action-btn');
            if (!button) return;

            const action = button.dataset.action;
            const id = button.dataset.id;

            if (!action || !id) return;

            if (action === 'move-to-cart') moveToCart(id);
            if (action === 'remove-saved') removeSavedItem(id);
        });
    }
}

function setupCheckout() {
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (!checkoutBtn) return;

    checkoutBtn.addEventListener('click', () => {
        const cart = getCart();

        if (!cart.items || cart.items.length === 0) {
            showToast('Your cart is empty!', 'error');
            return;
        }

        window.location.href = '/checkout.html';
    });
}

function setupCoupons() {
    const applyBtn = document.getElementById('applyCouponBtn');

    if (applyBtn) {
        applyBtn.addEventListener('click', () => {
            const codeInput = document.getElementById('couponCode');
            const code = codeInput ? codeInput.value.trim() : '';

            if (!code) {
                showToast('Please enter a coupon code', 'info');
                return;
            }

            showToast(`Coupon "${code}" feature coming soon!`, 'info');
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderCart();
    renderSavedItems();
    updateSummary();
    setupCartActions();
    setupCheckout();
    setupCoupons();
});