// =======================
// Utils
// =======================

function formatINR(amount) {
    var num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN');
}

// =======================
// RESTAURANTS - Local Images
// =======================

const restaurantImages = {
    1: '/images/restaurants/biryani-hub.jpg',
    2: '/images/restaurants/chaat-corner.jpg',
    3: '/images/restaurants/fitbowl.jpg',
    4: '/images/restaurants/delhi-darbar.jpg',
    5: '/images/restaurants/bombay-vada-pav.jpg',
    6: '/images/restaurants/punjab-grill.jpg',
    7: '/images/restaurants/bengal-kitchen.jpg',
    8: '/images/restaurants/south-indian.jpg',
    9: '/images/restaurants/lucknowi.jpg',
    10: '/images/restaurants/gujarat-thali.jpg',
    11: '/images/restaurants/hyderabad-house.jpg',
    12: '/images/restaurants/kerala-cafe.jpg',
    13: '/images/restaurants/sindhi-sweets.jpg'
};

// =======================
// FOOD IMAGES
// =======================

const foodSpecificImages = {
    'Aloo Posto': '/images/foods/Aloo Posto.jpg',
    'Aloo Tikki Chaat': '/images/foods/Aloo Tikki Chaat.jpg',
    'Amritsari Fish': '/images/foods/Amritsari Fish.jpg',
    'Appam with Stew': '/images/foods/Appam with Stew.jpg',
    'Beef Fry': '/images/foods/Beef Fry.jpg',
    'Bhel Puri': '/images/foods/Bhel Puri.jpg',
    'Dahi Puri': '/images/foods/Dahi Puri.jpg',
    'Pani Puri': '/images/foods/Pani Puri.jpg',
    'Sev Puri': '/images/foods/Sev Puri.jpg',
    'Pav Bhaji': '/images/foods/Pav Bhaji.jpg',
    'Pav Bhaji (2)': '/images/foods/Pav Bhaji (2).jpg',
    'Vada pav': '/images/foods/Vada pav.jpg',
    'Samosa Pav': '/images/foods/Samosa Pav.jpg',
    'Samosa': '/images/foods/Samosa.jpg',
    'Kanda Bhaji': '/images/foods/Kanda Bhaji.jpg',
    'Misal Pav': '/images/foods/Misal Pav.jpg',
    'Butter Chicken': '/images/foods/Butter Chicken.jpg',
    'Butter Naan': '/images/foods/Butter Naan.jpg',
    'Garlic Naan': '/images/foods/Garlic Naan.jpg',
    'Tandoori Roti': '/images/foods/Tandoori Roti.jpg',
    'Roomali Roti': '/images/foods/Roomali Roti.jpg',
    'Thepla': '/images/foods/Thepla.jpg',
    'Hyderabad Biryani': '/images/foods/Hyderabad Biryani.jpg',
    'Hyderabad Mutton Biryani': '/images/foods/Hyderabad Mutton Biryani.jpg',
    'Chicken 65 Biryani': '/images/foods/Chicken 65 Biryani.jpg',
    'Lucknowi Chicken Biryani': '/images/foods/Lucknowi Chicken Biryani.jpg',
    'Mutton biryani': '/images/foods/Mutton biryani.jpg',
    'Veg Dum Biryani': '/images/foods/Veg Dum Biryani.jpg',
    'Veg Biryani': '/images/foods/Veg Biryani.jpg',
    'Chicken Biryani': '/images/foods/Chicken Biryani.jpg',
    'Chicken Tikka': '/images/foods/Chicken Tikka.jpg',
    'Chicken Caesar Salad': '/images/foods/Chicken Caesar Salad.jpg',
    'Chingri Malai Curry': '/images/foods/Chingri Malai Curry.jpg',
    'Fish Curry': '/images/foods/Fish Curry.jpg',
    'Shorshe Ilish': '/images/foods/Shorshe Ilish.jpg',
    'Malabar Fish Curry': '/images/foods/Malabar Fish Curry.jpg',
    'Malabar Prawn Roast': '/images/foods/Malabar Prawn Roast.jpg',
    'Mirchi Ka Salan': '/images/foods/Mirchi Ka Salan.jpg',
    'Dal Makhani': '/images/foods/Dal Makhani.jpg',
    'Dal Pakwan': '/images/foods/Dal Pakwan.jpg',
    'Dal Dhokli': '/images/foods/Dal Dhokli.jpg',
    'Masala Dosa': '/images/foods/Masala Dosa.jpg',
    'Plain Dosa': '/images/foods/Plain Dosa.jpg',
    'Onion Dosa': '/images/foods/Onion Dosa.jpg',
    'Uttapam': '/images/foods/Uttapam.jpg',
    'Idli 2pcs': '/images/foods/Idli 2pcs.jpg',
    'Vada': '/images/foods/Vada.jpg',
    'Puttu and kadala': '/images/foods/Puttu and kadala.jpg',
    'Kerala Parotta': '/images/foods/Kerala Parotta.jpg',
    'Filter Coffee': '/images/foods/Filter Coffee.jpg',
    'Galouti Kebab': '/images/foods/Galouti Kebab.jpg',
    'Kakori Kebab': '/images/foods/Kakori Kebab.jpg',
    'Paneer Butter Masala': '/images/foods/Paneer Butter Masala.jpg',
    'Shahi Paneer': '/images/foods/Shahi Paneer.jpg',
    'Malai Kofta': '/images/foods/Malai Kofta.jpg',
    'Greek Salad': '/images/foods/Greek Salad.jpg',
    'Quinoa Bowl': '/images/foods/Quinoa Bowl.jpg',
    'Fruit Bowl': '/images/foods/Fruit Bowl.jpg',
    'Gulab Jamun': '/images/foods/Gulab Jamun.jpg',
    'Jalebi': '/images/foods/Jalebi.jpg',
    'Kaju Katli': '/images/foods/Kaju Katli.jpg',
    'Rasgulla': '/images/foods/Rasgulla.jpg',
    'Sandesh': '/images/foods/Sandesh.jpg',
    'Mohanthal': '/images/foods/Mohanthal.jpg',
    'Double Ka Meetha': '/images/foods/Double Ka Meetha.jpg',
    'Lassi': '/images/foods/Lassi.jpg',
    'Fresh juice': '/images/foods/Fresh juice.jpg',
    'Gujarati Thali': '/images/foods/Gujarati Thali.jpg',
    'Sindhi Curry': '/images/foods/Sindhi Curry.jpg',
    'Khichdi': '/images/foods/Khichdi.jpg',
    'Sai Bhaji': '/images/foods/Sai Bhaji.jpg',
    'Tandoori Chicken': '/images/foods/Tandoori Chicken.jpg',
    'street-food.avif': '/images/foods/street-food.avif'
};

// =======================
// CATEGORY IMAGES
// =======================

const categoryImages = {
    'North Indian': '/images/categories/north-indian.jpg',
    'South Indian': '/images/categories/south-indian.jpg',
    'Biryani': '/images/categories/biryani.jpg',
    'Chinese': '/images/categories/chinese.jpg',
    'Snacks & Street Food': '/images/categories/street-food.jpg',
    'Desserts & Beverages': '/images/categories/desserts.jpg'
};

const defaultRestaurantImage = '/images/restaurants/default.jpg';
const defaultFoodImage = '/images/foods/default.jpg';
const defaultCategoryImage = '/images/categories/default.jpg';

// =======================
// CART HELPERS
// =======================

function getCart() {
    try {
        return JSON.parse(localStorage.getItem('swadify_cart')) || { items: [] };
    } catch (e) {
        return { items: [] };
    }
}

function saveCart(cart) {
    localStorage.setItem('swadify_cart', JSON.stringify(cart));
}

function canAddToCart(food, cart) {
    if (!cart.items || cart.items.length === 0) return true;

    var existingRestaurantId = String(cart.items[0].restaurant_id || '');
    var newRestaurantId = String(food.restaurant_id || '');

    if (!existingRestaurantId || !newRestaurantId) return true;

    return existingRestaurantId === newRestaurantId;
}

// =======================
// RESTAURANTS
// =======================

function createRestaurantCard(r) {
    var card = document.createElement('article');
    card.className = 'restaurant-card';

    var rating = r.rating != null ? r.rating : 4.3;
    var eta = r.delivery_time_min || 30;
    var fee = r.delivery_fee != null ? r.delivery_fee : 0;

    var imageUrl = r.image_url || restaurantImages[r.id] || defaultRestaurantImage;

    card.innerHTML =
        '<div class="restaurant-thumb">' +
        '  <img src="' + imageUrl + '" alt="' + (r.name || '') + '" loading="lazy" onerror="this.src=\'' + defaultRestaurantImage + '\'" />' +
        '</div>' +
        '<div class="restaurant-body">' +
        '  <h3 class="restaurant-name">' + (r.name || '') + '</h3>' +
        '  <p class="restaurant-meta">' +
        '    <span class="rating">⭐ ' + rating + '</span>' +
        '    <span>·</span>' +
        '    <span>' + eta + ' mins</span>' +
        '    <span>·</span>' +
        '    <span>₹' + fee + ' delivery</span>' +
        '  </p>' +
        '  <p class="restaurant-cuisine">' + (r.cuisine || 'Indian') + '</p>' +
        '</div>';

    card.addEventListener('click', function() {
        var url = '/restaurant.html?restaurantId=' + r.id + '&restaurantName=' + encodeURIComponent(r.name || '');
        window.location.href = url;
    });

    return card;
}

async function loadRestaurants() {
    var grid = document.getElementById('restaurantGrid');
    if (!grid) return;

    grid.innerHTML = '';
    for (var i = 0; i < 8; i++) {
        var sk = document.createElement('div');
        sk.className = 'restaurant-card skeleton';
        sk.style.height = '240px';
        grid.appendChild(sk);
    }

    try {
        var res = await fetch('/api/restaurants');
        var data = await res.json();

        var restaurants = [];
        if (Array.isArray(data)) {
            restaurants = data;
        } else if (data && Array.isArray(data.restaurants)) {
            restaurants = data.restaurants;
        }

        grid.innerHTML = '';

        if (!res.ok || !restaurants.length) {
            grid.innerHTML = '<span class="text-subtle">No restaurants available yet.</span>';
            return;
        }

        restaurants.forEach(function(r) {
            grid.appendChild(createRestaurantCard(r));
        });
    } catch (err) {
        console.error('Error loading restaurants:', err);
        grid.innerHTML = '<span class="text-subtle">Failed to load restaurants. Please refresh.</span>';
        if (window.showToast) showToast('Failed to load restaurants', 'error');
    }
}

// =======================
// CATEGORIES
// =======================

function createCategoryCard(cat) {
    var div = document.createElement('div');
    div.className = 'category-card';

    var bgImage = categoryImages[cat.name] || defaultCategoryImage;

    div.style.background = 'linear-gradient(145deg, rgba(0,0,0,0.7), rgba(0,0,0,0.4)), url("' + bgImage + '")';
    div.style.backgroundSize = 'cover';
    div.style.backgroundPosition = 'center';
    div.style.color = 'white';
    div.style.border = 'none';
    div.style.minHeight = '140px';
    div.style.display = 'flex';
    div.style.flexDirection = 'column';
    div.style.justifyContent = 'flex-end';
    div.style.padding = '16px';

    div.innerHTML =
        '<div class="category-name" style="color: white; font-size: 20px; font-weight: 600; margin-bottom: 4px;">' +
        cat.name +
        '</div>' +
        '<div class="category-desc" style="color: rgba(255,255,255,0.9); font-size: 13px;">' +
        (cat.description || 'Explore ' + cat.name + ' dishes') +
        '</div>';

    div.addEventListener('click', function() {
        var url = '/products.html?categoryId=' + cat.id + '&categoryName=' + encodeURIComponent(cat.name);
        window.location.href = url;
    });

    return div;
}

async function loadCategories() {
    var row = document.getElementById('categoryRow');
    if (!row) return;

    row.innerHTML = '';
    for (var i = 0; i < 6; i++) {
        var sk = document.createElement('div');
        sk.className = 'category-card skeleton';
        sk.style.minWidth = '160px';
        sk.style.height = '140px';
        row.appendChild(sk);
    }

    try {
        var res = await fetch('/api/foods/categories');
        var data = await res.json();

        row.innerHTML = '';

        if (!res.ok || data.status !== 'success' || !data.categories || data.categories.length === 0) {
            row.innerHTML = '<span class="text-subtle">No categories found.</span>';
            return;
        }

        data.categories.forEach(function(cat) {
            row.appendChild(createCategoryCard(cat));
        });
    } catch (err) {
        console.error('Error loading categories:', err);
        row.innerHTML = '<span class="text-subtle">Failed to load categories.</span>';
        if (window.showToast) showToast('Failed to load categories', 'error');
    }
}

// =======================
// FEATURED FOODS
// =======================

function getFoodImage(food) {
    var foodName = food.name;

    if (foodSpecificImages[foodName]) {
        return foodSpecificImages[foodName];
    }

    var cleanName = foodName.replace(/\(\d+\s*pcs\)/g, '').trim();
    if (foodSpecificImages[cleanName]) {
        return foodSpecificImages[cleanName];
    }

    var dbToImageMap = {
        'Hyderabad Chicken Biryani': '/images/foods/Hyderabad Biryani.jpg',
        'Hyderabadi Chicken Biryani': '/images/foods/Hyderabad Biryani.jpg',
        'Idli (2 pcs)': '/images/foods/Idli 2pcs.jpg',
        'Pani Puri (6 pcs)': '/images/foods/Pani Puri.jpg',
        'Vada Pav': '/images/foods/Vada pav.jpg'
    };

    if (dbToImageMap[foodName]) {
        return dbToImageMap[foodName];
    }

    var matchingKey = Object.keys(foodSpecificImages).find(function(key) {
        return foodName.toLowerCase() === key.toLowerCase() ||
            foodName.toLowerCase().includes(key.toLowerCase()) ||
            key.toLowerCase().includes(foodName.toLowerCase());
    });

    if (matchingKey) {
        return foodSpecificImages[matchingKey];
    }

    return defaultFoodImage;
}

function createFoodCard(food) {
    var div = document.createElement('div');
    div.className = 'food-card';
    var isVeg = !!food.is_veg;
    var dotClass = isVeg ? 'veg-dot' : 'nonveg-dot';
    var imageUrl = getFoodImage(food);

    div.innerHTML =
        '<div class="food-row">' +
        '  <div class="food-content">' +
        '    <div class="food-header">' +
        '      <div>' +
        '        <div class="food-title">' + food.name + '</div>' +
        '        <div class="food-meta">' + (food.category_name || '') + '</div>' +
        '      </div>' +
        '      <div class="' + dotClass + '"></div>' +
        '    </div>' +
        '    <div class="food-description">' +
        (food.description ? food.description.substring(0, 70) + '...' : 'Delicious ' + food.name) +
        '    </div>' +
        '    <div class="food-footer">' +
        '      <span class="food-price">' + formatINR(food.price) + '</span>' +
        '      <button class="food-add-btn" type="button">ADD</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="food-image-wrapper">' +
        '    <img src="' + imageUrl + '" alt="' + food.name + '" loading="lazy" onerror="this.src=\'' + defaultFoodImage + '\'" />' +
        '  </div>' +
        '</div>';

    var btn = div.querySelector('.food-add-btn');
    btn.addEventListener('click', function(e) {
        e.stopPropagation();

        var cart = getCart();

        if (!canAddToCart(food, cart)) {
            var confirmReplace = confirm(
                'Your cart contains items from another restaurant. Do you want to clear the cart and add this item?'
            );

            if (!confirmReplace) return;

            cart.items = [];
        }

        var existing = cart.items.find(function(i) {
            return String(i.id) === String(food.id);
        });

        if (existing) {
            existing.quantity = (existing.quantity || 1) + 1;
        } else {
            cart.items.push({
                id: food.id,
                name: food.name,
                price: Number(food.price) || 0,
                quantity: 1,
                is_veg: food.is_veg,
                image_url: imageUrl,
                restaurant_name: food.restaurant_name || 'Swadify',
                restaurant_id: food.restaurant_id || ''
            });
        }

        saveCart(cart);

        btn.textContent = '✓';
        btn.style.background = '#22c55e';
        btn.style.color = 'white';
        btn.style.border = 'none';

        setTimeout(function() {
            btn.textContent = 'ADD';
            btn.style.background = '';
            btn.style.color = '';
            btn.style.border = '';
        }, 1000);

        updateCartSummary();
        if (typeof window.updateNavbarCartSummary === 'function') {
            window.updateNavbarCartSummary();
        }

        if (window.showToast) showToast(food.name + ' added to cart!', 'success');
    });

    return div;
}

async function loadFeaturedFoods() {
    var grid = document.getElementById('featuredGrid');
    if (!grid) return;

    grid.innerHTML = '';
    for (var i = 0; i < 8; i++) {
        var sk = document.createElement('div');
        sk.className = 'food-card skeleton';
        sk.style.height = '140px';
        grid.appendChild(sk);
    }

    try {
        var res = await fetch('/api/foods/featured?limit=8');
        var data = await res.json();

        grid.innerHTML = '';

        if (!res.ok || data.status !== 'success' || !data.foods || data.foods.length === 0) {
            grid.innerHTML = '<span class="text-subtle">No featured dishes found.</span>';
            return;
        }

        data.foods.forEach(function(food) {
            grid.appendChild(createFoodCard(food));
        });
    } catch (err) {
        console.error('Error loading featured foods:', err);
        grid.innerHTML = '<span class="text-subtle">Failed to load dishes.</span>';
        if (window.showToast) showToast('Failed to load featured dishes', 'error');
    }
}

// =======================
// CART SUMMARY
// =======================

function updateCartSummary() {
    var cartSummary = document.getElementById('cartSummary');
    if (!cartSummary) return;

    try {
        var cart = getCart();
        var items = cart.items || [];

        var count = items.reduce(function(sum, item) {
            return sum + (item.quantity || 1);
        }, 0);

        var total = items.reduce(function(sum, item) {
            return sum + ((Number(item.price) || 0) * (item.quantity || 1));
        }, 0);

        cartSummary.textContent = 'Cart · ' + count + ' item' + (count !== 1 ? 's' : '') + ' · ₹' + total;
    } catch (e) {
        cartSummary.textContent = 'Cart · 0 items · ₹0';
    }
}

// =======================
// INIT
// =======================

document.addEventListener('DOMContentLoaded', function() {
    loadRestaurants();
    loadCategories();
    loadFeaturedFoods();
    updateCartSummary();
});