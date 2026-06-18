var CART_KEY = 'swadify_cart';
var allFoods = [];
var currentCategoryId = null;
var highlightedFoodId = null;

function formatINR(amount) {
    var num = Number(amount) || 0;
    return num.toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    });
}

function getImageUrl(food) {
    if (food.image_url) return food.image_url;
    return '/images/foods/default.jpg';
}

function loadCart() {
    try {
        var raw = localStorage.getItem(CART_KEY);
        if (!raw) return { items: [] };
        var parsed = JSON.parse(raw);
        if (!parsed.items) parsed.items = [];
        return parsed;
    } catch (e) {
        return { items: [] };
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function getCartTotals(cart) {
    cart = cart || loadCart();
    var items = cart.items || [];
    var count = 0;
    var total = 0;

    items.forEach(function(item) {
        count += Number(item.quantity) || 1;
        total += (Number(item.quantity) || 1) * Number(item.price || 0);
    });

    return { count: count, total: total };
}

function updateCartSummary() {
    var el = document.getElementById('cartSummary');
    if (!el) return;

    var totals = getCartTotals();
    el.textContent =
        'Cart · ' +
        totals.count +
        ' item' +
        (totals.count !== 1 ? 's' : '') +
        ' · ' +
        formatINR(totals.total);
}

function canAddToCart(food, cart) {
    if (!cart.items || cart.items.length === 0) return true;

    var existingRestaurantId = String(cart.items[0].restaurant_id || '');
    var newRestaurantId = String(food.restaurant_id || '');

    if (!existingRestaurantId || !newRestaurantId) return true;

    return existingRestaurantId === newRestaurantId;
}

function addToCart(food) {
    var cart = loadCart();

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
            category_name: food.category_name || '',
            image_url: getImageUrl(food),
            restaurant_name: food.restaurant_name || 'Swadify',
            restaurant_id: food.restaurant_id || ''
        });
    }

    saveCart(cart);
    updateCartSummary();
    showToast(`${food.name} added to cart!`, 'success');
}

function createFoodCard(food) {
    var div = document.createElement('div');
    div.className = 'food-card';
    div.id = 'food-' + food.id;

    var isVeg = !!food.is_veg;
    var dotClass = isVeg ? 'veg-dot' : 'nonveg-dot';
    var imgSrc = getImageUrl(food);

    var html =
        '<div class="food-card-main">' +
        '  <div class="food-info">' +
        '    <div class="food-card-top">' +
        '      <div>' +
        '        <div class="food-title">' + food.name + '</div>' +
        '        <div class="food-meta">' + (food.category_name || '') + '</div>' +
        '      </div>' +
        '      <div class="' + dotClass + '"></div>' +
        '    </div>' +
        '    <div class="food-desc">' + (food.description ? food.description : '') + '</div>' +
        '    <div class="food-card-bottom">' +
        '      <div class="food-price">' + formatINR(food.price) + '</div>' +
        '      <button type="button" class="food-cta">Add to cart</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="food-image-wrapper">' +
        '    <img class="food-image" src="' + imgSrc + '" alt="' + food.name + '" loading="lazy" onerror="this.src=\'/images/foods/default.jpg\'" />' +
        '  </div>' +
        '</div>';

    div.innerHTML = html;

    var btn = div.querySelector('.food-cta');
    btn.addEventListener('click', function() {
        addToCart(food);

        btn.textContent = '✓ Added';
        btn.style.background = '#22c55e';
        btn.style.color = '#fff';
        btn.style.border = 'none';

        setTimeout(function() {
            btn.textContent = 'Add to cart';
            btn.style.background = '';
            btn.style.color = '';
            btn.style.border = '';
        }, 1000);
    });

    return div;
}

function renderProducts(filteredFoods) {
    var grid = document.getElementById('productsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    if (!filteredFoods || filteredFoods.length === 0) {
        grid.innerHTML =
            '<span class="text-subtle">No dishes found for the selected filters.</span>';
        return;
    }

    filteredFoods.forEach(function(food) {
        grid.appendChild(createFoodCard(food));
    });

    if (highlightedFoodId) {
        var el = document.getElementById('food-' + highlightedFoodId);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.style.boxShadow = '0 0 0 1px rgba(34,197,94,0.6)';
            setTimeout(function() {
                el.style.boxShadow = '';
            }, 1200);
        }
    }
}

function applyFilters() {
    var vegCheckbox = document.getElementById('vegFilter');
    var searchInput = document.getElementById('searchInput');

    var vegOnly = vegCheckbox && vegCheckbox.checked;
    var searchText = searchInput ? searchInput.value.trim().toLowerCase() : '';

    var filtered = allFoods.filter(function(f) {
        if (vegOnly && !f.is_veg) return false;

        if (searchText) {
            var matchString =
                (f.name || '') + ' ' +
                (f.description || '') + ' ' +
                (f.category_name || '');

            matchString = matchString.toLowerCase();

            if (matchString.indexOf(searchText) === -1) return false;
        }

        return true;
    });

    renderProducts(filtered);
}

async function loadCategoriesForFilter(initialCategoryId) {
    var select = document.getElementById('categoryFilter');
    if (!select) return;

    try {
        var res = await fetch('/api/foods/categories');
        var data = await res.json();

        if (!(res.ok && data.status === 'success' && data.categories)) return;

        data.categories.forEach(function(cat) {
            var opt = document.createElement('option');
            opt.value = String(cat.id);
            opt.textContent = cat.name;
            select.appendChild(opt);
        });

        if (initialCategoryId) {
            select.value = String(initialCategoryId);
        }
    } catch (e) {
        console.error(e);
        showToast('Failed to load categories', 'error');
    }
}

async function loadFoods(initialCategoryId) {
    try {
        var url = '/api/foods';
        if (initialCategoryId) {
            url += '?categoryId=' + encodeURIComponent(initialCategoryId);
        }

        var res = await fetch(url);
        var data = await res.json();

        if (!(res.ok && data.status === 'success' && data.foods)) {
            allFoods = [];
        } else {
            allFoods = data.foods;
        }

        applyFilters();
    } catch (e) {
        console.error(e);
        showToast('Failed to load foods', 'error');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    var params = new URLSearchParams(window.location.search);
    var initialCategoryId = params.get('categoryId');
    var initialCategoryName = params.get('categoryName');
    var foodId = params.get('foodId');

    if (foodId) {
        highlightedFoodId = parseInt(foodId, 10) || null;
    }

    if (initialCategoryId) {
        currentCategoryId = parseInt(initialCategoryId, 10) || null;
    }

    var subtitleEl = document.getElementById('productsSubtitle');
    if (subtitleEl && initialCategoryName) {
        subtitleEl.textContent = initialCategoryName + ' · curated dishes for you.';
    }

    var categorySelect = document.getElementById('categoryFilter');
    var vegCheckbox = document.getElementById('vegFilter');
    var searchInput = document.getElementById('searchInput');

    if (categorySelect) {
        categorySelect.addEventListener('change', function() {
            var val = categorySelect.value;
            currentCategoryId = val ? parseInt(val, 10) || null : null;
            loadFoods(currentCategoryId);

            if (subtitleEl) {
                if (categorySelect.selectedIndex > 0) {
                    subtitleEl.textContent =
                        categorySelect.options[categorySelect.selectedIndex].text +
                        ' · curated dishes for you.';
                } else {
                    subtitleEl.textContent =
                        'All dishes · curated Indian favourites across categories.';
                }
            }
        });
    }

    if (vegCheckbox) {
        vegCheckbox.addEventListener('change', applyFilters);
    }

    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }

    updateCartSummary();
    loadCategoriesForFilter(initialCategoryId);
    loadFoods(initialCategoryId);
});