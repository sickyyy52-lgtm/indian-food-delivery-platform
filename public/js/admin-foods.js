console.log('🔥 admin-foods.js loaded');

let allFoods = [];
let allRestaurants = [];
let allCategories = [];
let editingFoodId = null;

function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
}

function setVal(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value || '';
}

function setChecked(id, value) {
    const el = document.getElementById(id);
    if (el) el.checked = !!Number(value) || value === true;
}

function isChecked(id) {
    const el = document.getElementById(id);
    return el ? el.checked : false;
}

function clearFoodForm() {
    editingFoodId = null;
    setVal('foodName', '');
    setVal('foodPrice', '');
    setVal('foodRestaurant', '');
    setVal('foodCategory', '');
    setVal('foodImage', '');
    setVal('foodDescription', '');
    setChecked('foodVeg', false);
    setChecked('foodAvailable', true);
    setChecked('foodFeatured', false);

    const title = document.getElementById('foodFormTitle');
    if (title) title.textContent = 'Add Menu Item';
}

function showFoodForm() {
    const box = document.getElementById('foodFormBox');
    if (box) box.classList.remove('hidden');
}

function hideFoodForm() {
    const box = document.getElementById('foodFormBox');
    if (box) box.classList.add('hidden');
    clearFoodForm();
}

function populateRestaurantDropdown() {
    const select = document.getElementById('foodRestaurant');
    if (!select) return;

    select.innerHTML =
        '<option value="">Select restaurant</option>' +
        allRestaurants.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
}

function populateCategoryDropdown() {
    const select = document.getElementById('foodCategory');
    if (!select) return;

    select.innerHTML =
        '<option value="">Select category</option>' +
        allCategories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

function renderFoods(foods) {
    const grid = document.getElementById('foodsGrid');
    if (!grid) return;

    if (!foods || !foods.length) {
        grid.innerHTML = '<p>No food items found.</p>';
        return;
    }

    grid.innerHTML = foods.map(food => `
        <div class="food-admin-card">
            <img class="food-admin-image" src="${food.image_url || '/images/foods/default.jpg'}" alt="${food.name}" onerror="this.src='/images/foods/default.jpg'" />
            <div class="food-admin-body">
                <div class="food-admin-name">${food.name}</div>
                <div class="food-admin-meta">${food.restaurant_name || 'No restaurant'}</div>
                <div class="food-admin-meta">${food.category_name || 'No category'}</div>
                <div class="food-admin-meta">₹${food.price} · ${food.is_veg ? 'Veg' : 'Non-Veg'}</div>
                <div class="food-admin-meta">${food.is_available ? 'Available' : 'Unavailable'} · ${food.is_featured ? 'Featured' : 'Regular'}</div>

                <div class="food-admin-actions">
                    <button class="outline-btn edit-food-btn" data-id="${food.id}">Edit</button>
                    <button class="danger-btn delete-food-btn" data-id="${food.id}">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function fetchFoods() {
    const grid = document.getElementById('foodsGrid');
    if (grid) grid.innerHTML = '<p>Loading food items...</p>';

    try {
        const res = await fetch('/api/foods/admin/all', { credentials: 'include' });
        const data = await res.json();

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

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to load food items');
        }

        allFoods = data.foods || [];
        renderFoods(allFoods);
    } catch (err) {
        console.error('fetchFoods error:', err);
        if (grid) grid.innerHTML = '<p>Failed to load food items.</p>';
        showToast('Failed to load food items', 'error');
    }
}

async function fetchRestaurants() {
    try {
        const res = await fetch('/api/restaurants/admin/all', { credentials: 'include' });
        const data = await res.json();

        if (res.ok && data.status === 'success') {
            allRestaurants = data.restaurants || [];
            populateRestaurantDropdown();
        }
    } catch (err) {
        console.error('Failed to load restaurants', err);
        showToast('Failed to load restaurants', 'error');
    }
}

async function fetchCategories() {
    try {
        const res = await fetch('/api/foods/categories');
        const data = await res.json();

        if (res.ok && data.status === 'success') {
            allCategories = data.categories || [];
            populateCategoryDropdown();
        }
    } catch (err) {
        console.error('Failed to load categories', err);
        showToast('Failed to load categories', 'error');
    }
}

async function saveFood() {
    const payload = {
        name: getVal('foodName'),
        price: getVal('foodPrice'),
        restaurant_id: getVal('foodRestaurant'),
        category_id: getVal('foodCategory'),
        image_url: getVal('foodImage'),
        description: getVal('foodDescription'),
        is_veg: isChecked('foodVeg') ? 1 : 0,
        is_available: isChecked('foodAvailable') ? 1 : 0,
        is_featured: isChecked('foodFeatured') ? 1 : 0
    };

    if (!payload.name || !payload.price || !payload.restaurant_id || !payload.category_id) {
        showToast('Name, price, restaurant and category are required', 'info');
        return;
    }

    try {
        const url = editingFoodId ? `/api/foods/admin/${editingFoodId}` : '/api/foods/admin';
        const method = editingFoodId ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to save food item');
        }

        showToast(editingFoodId ? 'Food item updated successfully!' : 'Food item added successfully!', 'success');
        hideFoodForm();
        fetchFoods();
    } catch (err) {
        console.error('saveFood error:', err);
        showToast(err.message || 'Failed to save food item', 'error');
    }
}

function startEditFood(id) {
    const food = allFoods.find(f => String(f.id) === String(id));
    if (!food) return;

    editingFoodId = food.id;

    setVal('foodName', food.name);
    setVal('foodPrice', food.price);
    setVal('foodRestaurant', food.restaurant_id);
    setVal('foodCategory', food.category_id);
    setVal('foodImage', food.image_url);
    setVal('foodDescription', food.description);
    setChecked('foodVeg', food.is_veg);
    setChecked('foodAvailable', food.is_available);
    setChecked('foodFeatured', food.is_featured);

    const title = document.getElementById('foodFormTitle');
    if (title) title.textContent = 'Edit Menu Item';

    showFoodForm();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deleteFood(id) {
    const confirmed = confirm('Are you sure you want to delete this food item?');
    if (!confirmed) return;

    try {
        const res = await fetch(`/api/foods/admin/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to delete food item');
        }

        showToast('Food item deleted successfully!', 'success');
        fetchFoods();
    } catch (err) {
        console.error('deleteFood error:', err);
        showToast(err.message || 'Failed to delete food item', 'error');
    }
}

document.addEventListener('DOMContentLoaded', async function() {
    const showAddBtn = document.getElementById('showAddFoodBtn');
    const cancelBtn = document.getElementById('cancelFoodBtn');
    const saveBtn = document.getElementById('saveFoodBtn');
    const grid = document.getElementById('foodsGrid');
    const logoutBtn = document.getElementById('logoutBtn');

    if (showAddBtn) {
        showAddBtn.addEventListener('click', function() {
            clearFoodForm();
            showFoodForm();
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', hideFoodForm);
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', saveFood);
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

    if (grid) {
        grid.addEventListener('click', function(e) {
            const editBtn = e.target.closest('.edit-food-btn');
            const deleteBtn = e.target.closest('.delete-food-btn');

            if (editBtn) startEditFood(editBtn.dataset.id);
            if (deleteBtn) deleteFood(deleteBtn.dataset.id);
        });
    }

    await fetchRestaurants();
    await fetchCategories();
    await fetchFoods();
});