const CART_KEY = 'swadify_cart';
const PAYMENT_STORAGE_KEY = 'swadify_last_payment';
const PLACEHOLDER_IMAGE = '/images/foods/default-food.jpg';
const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

function normalizeAmount(amount) {
    return Number(((Number(amount) || 0) + Number.EPSILON).toFixed(2));
}

function calculateTaxAmount(subtotal) {
    return normalizeAmount(Math.round(normalizeAmount(subtotal) * 0.05));
}

function loadCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        if (!raw) return { items: [] };
        const parsed = JSON.parse(raw);
        if (!parsed.items) parsed.items = [];
        return parsed;
    } catch (err) {
        return { items: [] };
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function savePaymentResult(result) {
    sessionStorage.setItem(PAYMENT_STORAGE_KEY, JSON.stringify(result));
}

function clearPaymentResult() {
    sessionStorage.removeItem(PAYMENT_STORAGE_KEY);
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

function getCartRestaurantId(cart) {
    if (!cart.items || !cart.items.length) {
        return null;
    }

    return cart.items[0].restaurant_id || null;
}

function getStoredDeliveryFee(cart) {
    if (!cart.items || !cart.items.length) {
        return null;
    }

    const firstItem = cart.items[0];
    const candidate = firstItem.restaurant_delivery_fee ?? firstItem.delivery_fee;

    if (candidate == null || candidate === '') {
        return null;
    }

    return normalizeAmount(candidate);
}

function persistRestaurantDeliveryFee(cart, deliveryFee) {
    const normalizedDeliveryFee = normalizeAmount(deliveryFee);

    cart.items = (cart.items || []).map((item) => ({
        ...item,
        restaurant_delivery_fee: normalizedDeliveryFee
    }));

    saveCart(cart);
}

async function fetchRestaurantDeliveryFee(restaurantId) {
    const res = await fetch(`/api/restaurants/${encodeURIComponent(restaurantId)}`);
    const data = await res.json();

    if (!res.ok || !data.restaurant) {
        throw new Error(
            data.message ||
            data.error ||
            'Failed to resolve restaurant delivery fee'
        );
    }

    return normalizeAmount(data.restaurant.delivery_fee || 0);
}

async function resolveDeliveryFee(cart) {
    if (!cart.items || !cart.items.length) {
        return 0;
    }

    const storedDeliveryFee = getStoredDeliveryFee(cart);
    if (storedDeliveryFee != null) {
        console.log('[Checkout] using stored delivery fee:', storedDeliveryFee);
        return storedDeliveryFee;
    }

    const restaurantId = getCartRestaurantId(cart);
    if (!restaurantId) {
        console.warn('[Checkout] missing restaurant_id in cart; defaulting delivery fee to 0');
        return 0;
    }

    const fetchedDeliveryFee = await fetchRestaurantDeliveryFee(restaurantId);
    persistRestaurantDeliveryFee(cart, fetchedDeliveryFee);

    console.log('[Checkout] fetched restaurant delivery fee:', {
        restaurantId,
        deliveryFee: fetchedDeliveryFee
    });

    return fetchedDeliveryFee;
}

function calculateTotals(cart, deliveryFee) {
    const subtotal = (cart.items || []).reduce((sum, item) => {
        return normalizeAmount(
            sum + (Number(item.price) || 0) * (Number(item.quantity) || 1)
        );
    }, 0);

    const normalizedDeliveryFee = normalizeAmount(
        cart.items && cart.items.length > 0 ? deliveryFee || 0 : 0
    );
    const tax = calculateTaxAmount(subtotal);
    const total = normalizeAmount(subtotal + normalizedDeliveryFee + tax);

    return { subtotal, deliveryFee: normalizedDeliveryFee, tax, total };
}

function hasMixedRestaurants(cart) {
    if (!cart.items || cart.items.length <= 1) return false;

    const firstRestaurantId = String(cart.items[0].restaurant_id || '');
    if (!firstRestaurantId) return false;

    return cart.items.some((item) => {
        return String(item.restaurant_id || '') !== firstRestaurantId;
    });
}

function getSelectedPaymentMethod() {
    const paymentMethodEl = document.querySelector(
        'input[name="paymentMethod"]:checked'
    );

    return paymentMethodEl ? String(paymentMethodEl.value).toUpperCase() : 'COD';
}

function isOnlinePaymentMethod(paymentMethod) {
    return paymentMethod === 'UPI' || paymentMethod === 'CARD';
}

function setCheckoutError(message) {
    const checkoutError = document.getElementById('checkoutError');

    if (!checkoutError) return;

    if (!message) {
        checkoutError.style.display = 'none';
        checkoutError.textContent = 'Something went wrong.';
        return;
    }

    checkoutError.textContent = message;
    checkoutError.style.display = 'block';
}

function clearCheckoutErrors() {
    const addressError = document.getElementById('addressError');
    if (addressError) {
        addressError.style.display = 'none';
    }

    setCheckoutError('');
}

function setPlaceOrderButtonState(disabled, customLabel) {
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    if (!placeOrderBtn) return;

    placeOrderBtn.disabled = disabled;

    if (customLabel) {
        placeOrderBtn.textContent = customLabel;
        return;
    }

    placeOrderBtn.textContent = isOnlinePaymentMethod(getSelectedPaymentMethod())
        ? 'Pay Now'
        : 'Place Order';
}

function updatePlaceOrderButtonLabel() {
    setPlaceOrderButtonState(false);
}

async function renderCheckout() {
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

        setPlaceOrderButtonState(true, 'Place Order');
        await updateSummary(cart);
        return;
    }

    const html = cart.items
        .map((item) => {
            const quantity = Number(item.quantity) || 1;
            const itemTotal = (Number(item.price) || 0) * quantity;

            return `
                <div class="checkout-item">
                    <div class="checkout-item-image">
                        <img src="${getSafeImage(item.image_url)}" alt="${
                            item.name
                        }" onerror="this.src='${PLACEHOLDER_IMAGE}'" />
                    </div>
                    <div class="checkout-item-info">
                        <div class="checkout-item-name">${item.name}</div>
                        <div class="checkout-item-meta">Qty: ${quantity}</div>
                    </div>
                    <div class="checkout-item-price">${formatINR(
                        itemTotal
                    )}</div>
                </div>
            `;
        })
        .join('');

    itemsContainer.innerHTML = html;
    await updateSummary(cart);
    updatePlaceOrderButtonLabel();
}

async function updateSummary(cartArg) {
    const cart = cartArg || loadCart();
    const deliveryFee = await resolveDeliveryFee(cart);
    const { subtotal, tax, total } = calculateTotals(cart, deliveryFee);

    const subtotalEl = document.getElementById('checkoutSubtotal');
    const deliveryFeeEl = document.getElementById('checkoutDeliveryFee');
    const taxEl = document.getElementById('checkoutTax');
    const totalEl = document.getElementById('checkoutTotal');

    if (subtotalEl) subtotalEl.textContent = formatINR(subtotal);
    if (deliveryFeeEl) deliveryFeeEl.textContent = formatINR(deliveryFee);
    if (taxEl) taxEl.textContent = formatINR(tax);
    if (totalEl) totalEl.textContent = formatINR(total);

    console.log('[Checkout] summary totals:', {
        subtotal,
        deliveryFee,
        tax,
        total
    });

    return { subtotal, deliveryFee, tax, total };
}

async function buildCheckoutPayload() {
    const cart = loadCart();
    const addressInput = document.getElementById('deliveryAddress');

    clearCheckoutErrors();

    if (!cart.items || cart.items.length === 0) {
        setCheckoutError('Your cart is empty.');
        showToast('Your cart is empty.', 'error');
        return null;
    }

    if (hasMixedRestaurants(cart)) {
        setCheckoutError(
            'Your cart contains items from multiple restaurants. Please keep items from only one restaurant.'
        );
        showToast(
            'Your cart contains items from multiple restaurants.',
            'error'
        );
        return null;
    }

    const deliveryAddress = addressInput ? addressInput.value.trim() : '';
    if (!deliveryAddress) {
        const addressError = document.getElementById('addressError');
        if (addressError) {
            addressError.style.display = 'block';
        }
        showToast('Please enter delivery address.', 'info');
        return null;
    }

    const paymentMethod = getSelectedPaymentMethod();
    const totals = await updateSummary(cart);

    console.log('[Checkout] payload totals:', {
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        tax: totals.tax,
        total: totals.total
    });

    return {
        deliveryAddress,
        paymentMethod,
        totals,
        items: cart.items.map((item) => ({
            foodItemId: item.id,
            quantity: Number(item.quantity) || 1
        }))
    };
}

async function loadRazorpayCheckout() {
    if (window.Razorpay) {
        return;
    }

    const existingScript = document.querySelector(
        `script[src="${RAZORPAY_SCRIPT_URL}"]`
    );

    if (existingScript) {
        await new Promise((resolve, reject) => {
            existingScript.addEventListener('load', resolve, { once: true });
            existingScript.addEventListener(
                'error',
                () => reject(new Error('Failed to load Razorpay checkout.')),
                { once: true }
            );
        });
        return;
    }

    await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = RAZORPAY_SCRIPT_URL;
        script.async = true;
        script.onload = resolve;
        script.onerror = () =>
            reject(new Error('Failed to load Razorpay checkout.'));
        document.body.appendChild(script);
    });
}

async function createCashOnDeliveryOrder(payload) {
    const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
            items: payload.items,
            deliveryAddress: payload.deliveryAddress,
            paymentMethod: payload.paymentMethod
        })
    });

    if (res.status === 401) {
        showToast('Please log in to place your order.', 'error');
        window.location.href = '/login.html';
        return null;
    }

    const data = await res.json();

    if (!res.ok || data.status !== 'success') {
        throw new Error(data.message || 'Failed to place order');
    }

    return {
        orderId: data.orderId,
        totalAmount: data.total_amount,
        paymentMethod: payload.paymentMethod,
        payment: null
    };
}

async function createRazorpayOrder(payload) {
    console.log('[Checkout] create-order API request:', {
        subtotal: payload.totals.subtotal,
        deliveryFee: payload.totals.deliveryFee,
        tax: payload.totals.tax,
        total: payload.totals.total,
        amountSentToApi: payload.totals.total,
        paymentMethod: payload.paymentMethod,
        items: payload.items
    });

    const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
            amount: payload.totals.total,
            items: payload.items,
            deliveryAddress: payload.deliveryAddress,
            paymentMethod: payload.paymentMethod
        })
    });

    if (res.status === 401) {
        showToast('Please log in to continue payment.', 'error');
        window.location.href = '/login.html';
        return null;
    }

    const data = await res.json();

    if (!res.ok || data.status !== 'success') {
        throw new Error(data.message || 'Failed to create payment order');
    }

    return data;
}

async function verifyRazorpayPayment(paymentResponse) {
    const res = await fetch('/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(paymentResponse)
    });

    if (res.status === 401) {
        showToast('Please log in to verify payment.', 'error');
        window.location.href = '/login.html';
        return null;
    }

    const data = await res.json();

    if (!res.ok || data.status !== 'success') {
        throw new Error(data.message || 'Failed to verify payment');
    }

    return data;
}

function handleSuccessfulOrder(result) {
    saveCart({ items: [] });

    clearPaymentResult();
    savePaymentResult({
        appOrderId: result.orderId,
        totalAmount: result.totalAmount,
        paymentMethod: result.paymentMethod,
        razorpayOrderId: result.payment ? result.payment.razorpayOrderId : null,
        razorpayPaymentId: result.payment
            ? result.payment.razorpayPaymentId
            : null,
        razorpaySignature: result.payment ? result.payment.razorpaySignature : null,
        createdAt: new Date().toISOString()
    });

    if (window.addNotification) {
        addNotification(
            'Order placed',
            `Your order #${result.orderId} has been placed successfully.`,
            'success'
        );
    }

    const successUrl = `/order-success.html?orderId=${encodeURIComponent(
        result.orderId
    )}&total=${encodeURIComponent(
        result.totalAmount
    )}&paymentMethod=${encodeURIComponent(result.paymentMethod)}`;

    window.location.href = successUrl;
}

async function startRazorpayPayment(payload) {
    await loadRazorpayCheckout();

    const paymentOrder = await createRazorpayOrder(payload);
    if (!paymentOrder) {
        return;
    }

    let paymentCompleted = false;

    const options = {
        key: paymentOrder.keyId,
        amount: paymentOrder.order.amount,
        currency: paymentOrder.order.currency,
        name: 'Swadify',
        description: 'Food order payment',
        order_id: paymentOrder.order.id,
        notes: {
            deliveryAddress: payload.deliveryAddress
        },
        config: {
            display: {
                sequence: [
                    'upi',
                    'card',
                    'netbanking',
                    'wallet',
                    'paylater'
                ],
                preferences: {
                    show_default_blocks: false
                }
            }
        },
        theme: {
            color: '#0f766e'
        },
        handler: async function(paymentResponse) {
            paymentCompleted = true;

            console.log('Razorpay checkout response:', {
                paymentId: paymentResponse.razorpay_payment_id,
                orderId: paymentResponse.razorpay_order_id,
                signature: paymentResponse.razorpay_signature
            });

            try {
                setPlaceOrderButtonState(true, 'Verifying Payment...');

                const verifiedPayment = await verifyRazorpayPayment(
                    paymentResponse
                );

                if (!verifiedPayment) {
                    return;
                }

                handleSuccessfulOrder({
                    orderId: verifiedPayment.orderId,
                    totalAmount: verifiedPayment.totalAmount,
                    paymentMethod: verifiedPayment.payment.paymentMethod,
                    payment: verifiedPayment.payment
                });
            } catch (err) {
                console.error('Payment verification error:', err);
                setCheckoutError(
                    err.message || 'Failed to verify payment. Please contact support.'
                );
                showToast(
                    err.message || 'Failed to verify payment.',
                    'error'
                );
                setPlaceOrderButtonState(false);
            }
        },
        modal: {
            ondismiss: function() {
                if (paymentCompleted) {
                    return;
                }

                showToast('Payment window closed before completion.', 'info');
                setPlaceOrderButtonState(false);
            }
        }
    };

    console.log('[Checkout] Razorpay options before open:', {
        key: options.key,
        amount: options.amount,
        currency: options.currency,
        name: options.name,
        description: options.description,
        order_id: options.order_id,
        notes: options.notes,
        config: options.config,
        prefill: options.prefill || null,
        contact: options.contact || null,
        email: options.email || null,
        theme: options.theme,
        hasHandler: typeof options.handler === 'function',
        hasModal: Boolean(options.modal)
    });

    const razorpayCheckout = new window.Razorpay(options);

    razorpayCheckout.on('payment.failed', function(response) {
        const message =
            response &&
            response.error &&
            (response.error.description || response.error.reason);

        console.error('Razorpay payment failed:', response);
        setCheckoutError(message || 'Payment failed. Please try again.');
        showToast(message || 'Payment failed. Please try again.', 'error');
        setPlaceOrderButtonState(false);
    });

    razorpayCheckout.open();
}

async function placeOrder() {
    try {
        const payload = await buildCheckoutPayload();
        if (!payload) {
            return;
        }

        clearPaymentResult();

        if (isOnlinePaymentMethod(payload.paymentMethod)) {
            setPlaceOrderButtonState(true, 'Preparing Payment...');
            await startRazorpayPayment(payload);
            return;
        }

        setPlaceOrderButtonState(true, 'Placing Order...');

        const orderResult = await createCashOnDeliveryOrder(payload);
        if (!orderResult) {
            return;
        }

        handleSuccessfulOrder(orderResult);
    } catch (err) {
        console.error('Checkout error:', err);
        setCheckoutError(err.message || 'Failed to place order');
        showToast(err.message || 'Failed to place order', 'error');
        setPlaceOrderButtonState(false);
    } finally {
        if (!document.hidden) {
            const placeOrderBtn = document.getElementById('placeOrderBtn');
            if (placeOrderBtn && !placeOrderBtn.disabled) {
                updatePlaceOrderButtonLabel();
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderCheckout().catch((err) => {
        console.error('Checkout render error:', err);
        setCheckoutError(err.message || 'Failed to load checkout totals.');
        showToast(err.message || 'Failed to load checkout totals.', 'error');
    });

    const placeOrderBtn = document.getElementById('placeOrderBtn');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', placeOrder);
    }

    document.querySelectorAll('input[name="paymentMethod"]').forEach((input) => {
        input.addEventListener('change', updatePlaceOrderButtonLabel);
    });

    updatePlaceOrderButtonLabel();
});
