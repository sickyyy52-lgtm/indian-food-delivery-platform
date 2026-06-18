console.log('🔥 Restaurant.js loaded');

const CART_KEY = 'swadify_cart';

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || { items: [] };
    } catch (err) {
        console.error('Cart parse error:', err);
        return { items: [] };
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function canAddToCart(item, cart) {
    if (!cart.items || cart.items.length === 0) return true;

    const existingRestaurantId = String(cart.items[0].restaurant_id || '');
    const newRestaurantId = String(item.restaurant_id || '');

    if (!existingRestaurantId || !newRestaurantId) return true;

    return existingRestaurantId === newRestaurantId;
}

function addToCart(item) {
    const cart = getCart();

    if (!canAddToCart(item, cart)) {
        const confirmReplace = confirm(
            'Your cart contains items from another restaurant. Do you want to clear the cart and add this item?'
        );

        if (!confirmReplace) return;

        cart.items = [];
    }

    const existing = cart.items.find(i => String(i.id) === String(item.id));

    if (existing) {
        existing.quantity = (Number(existing.quantity) || 1) + 1;
    } else {
        cart.items.push({
            id: item.id,
            name: item.name,
            price: Number(item.price) || 0,
            quantity: 1,
            image_url: item.image_url || '',
            restaurant_name: item.restaurant_name || '',
            restaurant_id: item.restaurant_id || ''
        });
    }

    saveCart(cart);
    updateCartCount();

    if (window.showToast) {
        showToast(`${item.name} added to cart!`, 'success');
    }
}

function updateCartCount() {
    const cart = getCart();

    const itemCount = cart.items.reduce((sum, item) => {
        return sum + (Number(item.quantity) || 1);
    }, 0);

    const total = cart.items.reduce((sum, item) => {
        return sum + ((Number(item.price) || 0) * (Number(item.quantity) || 1));
    }, 0);

    const cartSummary = document.getElementById('cartSummary');
    if (cartSummary) {
        cartSummary.textContent = `Cart · ${itemCount} item${itemCount !== 1 ? 's' : ''} · ₹${total}`;
    }
}

async function loadRestaurant() {
    const params = new URLSearchParams(window.location.search);
    const restaurantId = params.get('restaurantId');

    if (!restaurantId) {
        if (window.showToast) {
            showToast('Restaurant ID missing in URL', 'error');
        }
        window.location.href = '/';
        return;
    }

    try {
        // ✅ USER route only
        const res = await fetch(`/api/restaurants/${restaurantId}`);
        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || data.message || 'Failed to fetch restaurant');
        }

        renderRestaurantInfo(data.restaurant || {}, data.ratingSummary || null);
        renderMenu(data.menu || {}, data.restaurant ? data.restaurant.name : '', data.restaurant ? data.restaurant.id : restaurantId);
        renderReviews(data.reviews || []);
    } catch (err) {
        console.error('Error loading restaurant:', err);

        const restaurantInfo = document.getElementById('restaurantInfo');
        const menuContainer = document.getElementById('menuContainer');
        const reviewsContainer = document.getElementById('reviewsContainer');

        if (restaurantInfo) {
            restaurantInfo.innerHTML =
                '<p style="color:red; text-align:center; font-weight:600;">Failed to load restaurant details</p>';
        }

        if (menuContainer) {
            menuContainer.innerHTML =
                '<p style="color:red; text-align:center; font-weight:600;">Failed to load menu</p>';
        }

        if (reviewsContainer) {
            reviewsContainer.innerHTML =
                '<p style="color:red;">Failed to load reviews.</p>';
        }

        if (window.showToast) {
            showToast(err.message || 'Failed to load restaurant details', 'error');
        }
    }
}

function renderRestaurantInfo(restaurant, ratingSummary) {
    const restaurantInfo = document.getElementById('restaurantInfo');
    if (!restaurantInfo) return;

    const avgRating =
        ratingSummary && ratingSummary.averageRating != null ?
        Number(ratingSummary.averageRating).toFixed(1) :
        (restaurant.rating || 4.0);

    const totalReviews =
        ratingSummary && ratingSummary.totalReviews != null ?
        Number(ratingSummary.totalReviews) :
        0;

    restaurantInfo.innerHTML = `
        <h1 class="restaurant-name">${restaurant.name || 'Restaurant Name'}</h1>
        <div class="restaurant-cuisine">${restaurant.cuisine || 'Indian Cuisine'}</div>
        <div class="restaurant-stats">
            <div class="stat-item">⭐ Rating: ${avgRating}</div>
            <div class="stat-item">📝 ${totalReviews} review${totalReviews !== 1 ? 's' : ''}</div>
            <div class="stat-item">🕒 Delivery: ${restaurant.delivery_time_min || 30} mins</div>
            <div class="stat-item">🚚 Fee: ₹${restaurant.delivery_fee || 0}</div>
        </div>
    `;
}

function renderMenu(menu, restaurantName, restaurantId) {
    const menuContainer = document.getElementById('menuContainer');
    const categoryTabs = document.getElementById('categoryTabs');

    if (!menuContainer) return;

    const categories = Object.keys(menu || {});
    if (!categories.length) {
        menuContainer.innerHTML = '<p style="text-align:center; color:#666; padding:40px;">No menu items available</p>';
        if (categoryTabs) categoryTabs.innerHTML = '';
        return;
    }

    let tabsHtml = '';
    let html = '';

    categories.forEach(category => {
        const sectionId = category.toLowerCase().replace(/\s+/g, '-');
        const items = menu[category] || [];

        tabsHtml += `
            <button class="category-tab" onclick="document.getElementById('${sectionId}').scrollIntoView({ behavior: 'smooth' })">
                ${category}
            </button>
        `;

        html += `
            <section class="menu-section" id="${sectionId}">
                <h2 class="menu-section-title">${category}</h2>
                <div class="menu-items">
        `;

        items.forEach(item => {
            html += `
                <div class="menu-item">
                    <div class="menu-item-left">
                        <div class="menu-item-header">
                            <div class="${item.is_veg ? 'veg-icon' : 'nonveg-icon'}"></div>
                            <div class="menu-item-name">${item.name}</div>
                        </div>
                        <div class="menu-item-price">₹${Number(item.price) || 0}</div>
                        <div class="menu-item-desc">${item.description || ''}</div>
                    </div>
                    <div class="menu-item-right">
                        <img 
                            src="${item.image_url || 'https://picsum.photos/100/100'}"
                            alt="${item.name}"
                            class="menu-item-image"
                        />
                        <button
                            class="add-btn add-to-cart-btn"
                            data-id="${item.id}"
                            data-name="${encodeURIComponent(item.name || '')}"
                            data-price="${Number(item.price) || 0}"
                            data-image="${encodeURIComponent(item.image_url || '')}"
                            data-restaurant="${encodeURIComponent(restaurantName || '')}"
                            data-restaurant-id="${restaurantId}"
                        >
                            ADD
                        </button>
                    </div>
                </div>
            `;
        });

        html += `
                </div>
            </section>
        `;
    });

    if (categoryTabs) {
        categoryTabs.innerHTML = tabsHtml;
    }

    menuContainer.innerHTML = html;
    attachAddToCartListeners();
}

function renderReviews(reviews) {
    const reviewsContainer = document.getElementById('reviewsContainer');
    if (!reviewsContainer) return;

    if (!reviews || !reviews.length) {
        reviewsContainer.innerHTML =
            '<p style="color:#64748b;">No reviews yet. Be the first to review this restaurant!</p>';
        return;
    }

    reviewsContainer.innerHTML = reviews.map(review => `
        <div class="review-card">
            <div class="review-user">${review.user_name || 'Anonymous'}</div>
            <div class="review-rating">⭐ ${review.rating}/5</div>
            <div class="review-comment">${review.comment || 'No comment provided.'}</div>
            <div class="review-date">${new Date(review.created_at).toLocaleString('en-IN')}</div>
        </div>
    `).join('');
}

function attachAddToCartListeners() {
    const buttons = document.querySelectorAll('.add-to-cart-btn');

    buttons.forEach(button => {
        button.addEventListener('click', function() {
            const item = {
                id: button.dataset.id,
                name: decodeURIComponent(button.dataset.name || ''),
                price: Number(button.dataset.price) || 0,
                image_url: decodeURIComponent(button.dataset.image || ''),
                restaurant_name: decodeURIComponent(button.dataset.restaurant || ''),
                restaurant_id: button.dataset.restaurantId || ''
            };

            addToCart(item);
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    loadRestaurant();
});