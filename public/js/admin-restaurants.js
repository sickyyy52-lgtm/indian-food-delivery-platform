let allRestaurants = [];
let editingRestaurantId = null;

function getValue(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
}

function setValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value || '';
}

function clearForm() {
    editingRestaurantId = null;
    setValue('restaurantName', '');
    setValue('restaurantCuisine', '');
    setValue('restaurantImage', '');
    setValue('restaurantRating', '');
    setValue('restaurantDeliveryTime', '');
    setValue('restaurantDeliveryFee', '');
    setValue('restaurantDescription', '');

    const formTitle = document.getElementById('formTitle');
    if (formTitle) formTitle.textContent = 'Add Restaurant';
}

function showForm() {
    const box = document.getElementById('restaurantFormBox');
    if (box) box.classList.remove('hidden');
}

function hideForm() {
    const box = document.getElementById('restaurantFormBox');
    if (box) box.classList.add('hidden');
    clearForm();
}

function renderRestaurants(restaurants) {
    const grid = document.getElementById('restaurantsGrid');
    if (!grid) return;

    if (!restaurants || !restaurants.length) {
        grid.innerHTML = '<p>No restaurants found.</p>';
        return;
    }

    grid.innerHTML = restaurants.map(r => `
        <div class="restaurant-admin-card">
            <img class="restaurant-admin-image" src="${r.image_url || '/images/restaurants/default.jpg'}" alt="${r.name}" onerror="this.src='/images/restaurants/default.jpg'" />
            <div class="restaurant-admin-body">
                <div class="restaurant-admin-name">${r.name}</div>
                <div class="restaurant-admin-meta">${r.cuisine || 'Indian Cuisine'}</div>
                <div class="restaurant-admin-meta">⭐ ${r.rating || 4.0} · ${r.delivery_time_min || 30} mins · ₹${r.delivery_fee || 0} delivery</div>
                <div class="restaurant-admin-meta">${r.is_active ? 'Active' : 'Inactive'}</div>

                <div class="restaurant-admin-actions">
                    <button class="outline-btn edit-btn" data-id="${r.id}">Edit</button>
                    <button class="danger-btn delete-btn" data-id="${r.id}">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function fetchRestaurants() {
    const grid = document.getElementById('restaurantsGrid');
    if (grid) grid.innerHTML = '<p>Loading restaurants...</p>';

    try {
        const res = await fetch('/api/restaurants/admin/all', {
            credentials: 'include'
        });

        if (res.status === 401) {
            alert('Please log in as admin.');
            window.location.href = '/login.html';
            return;
        }

        if (res.status === 403) {
            alert('Admin access required.');
            window.location.href = '/';
            return;
        }

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to load restaurants');
        }

        allRestaurants = data.restaurants || [];
        renderRestaurants(allRestaurants);
    } catch (err) {
        console.error(err);
        if (grid) grid.innerHTML = '<p>Failed to load restaurants.</p>';
    }
}

async function saveRestaurant() {
    const payload = {
        name: getValue('restaurantName'),
        cuisine: getValue('restaurantCuisine'),
        image_url: getValue('restaurantImage'),
        rating: getValue('restaurantRating'),
        delivery_time_min: getValue('restaurantDeliveryTime'),
        delivery_fee: getValue('restaurantDeliveryFee'),
        description: getValue('restaurantDescription'),
        is_active: 1
    };

    if (!payload.name) {
        alert('Restaurant name is required');
        return;
    }

    try {
        const url = editingRestaurantId ?
            `/api/restaurants/admin/${editingRestaurantId}` :
            '/api/restaurants/admin';

        const method = editingRestaurantId ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to save restaurant');
        }

        alert(editingRestaurantId ? 'Restaurant updated successfully!' : 'Restaurant added successfully!');
        hideForm();
        fetchRestaurants();
    } catch (err) {
        console.error(err);
        alert(err.message || 'Failed to save restaurant');
    }
}

function startEdit(id) {
    const restaurant = allRestaurants.find(r => String(r.id) === String(id));
    if (!restaurant) return;

    editingRestaurantId = restaurant.id;

    setValue('restaurantName', restaurant.name);
    setValue('restaurantCuisine', restaurant.cuisine);
    setValue('restaurantImage', restaurant.image_url);
    setValue('restaurantRating', restaurant.rating);
    setValue('restaurantDeliveryTime', restaurant.delivery_time_min);
    setValue('restaurantDeliveryFee', restaurant.delivery_fee);
    setValue('restaurantDescription', restaurant.description);

    const formTitle = document.getElementById('formTitle');
    if (formTitle) formTitle.textContent = 'Edit Restaurant';

    showForm();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deleteRestaurant(id) {
    const confirmed = confirm('Are you sure you want to delete this restaurant?');
    if (!confirmed) return;

    try {
        const res = await fetch(`/api/restaurants/admin/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to delete restaurant');
        }

        alert('Restaurant deleted successfully!');
        fetchRestaurants();
    } catch (err) {
        console.error(err);
        alert(err.message || 'Failed to delete restaurant');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const showAddBtn = document.getElementById('showAddRestaurantBtn');
    const cancelBtn = document.getElementById('cancelRestaurantBtn');
    const saveBtn = document.getElementById('saveRestaurantBtn');
    const grid = document.getElementById('restaurantsGrid');
    const logoutBtn = document.getElementById('logoutBtn');

    if (showAddBtn) {
        showAddBtn.addEventListener('click', function() {
            clearForm();
            showForm();
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', hideForm);
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', saveRestaurant);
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
            const editBtn = e.target.closest('.edit-btn');
            const deleteBtn = e.target.closest('.delete-btn');

            if (editBtn) {
                startEdit(editBtn.dataset.id);
            }

            if (deleteBtn) {
                deleteRestaurant(deleteBtn.dataset.id);
            }
        });
    }

    fetchRestaurants();
});