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
            ' · ₹' +
            total;
    } catch (e) {
        cartSummary.textContent = 'Cart · 0 items · ₹0';
    }
}

function getInitials(name) {
    if (!name) return 'U';

    const parts = name.trim().split(/\s+/).filter(Boolean);

    if (parts.length === 1) {
        return parts[0].charAt(0).toUpperCase();
    }

    return (
        parts[0].charAt(0).toUpperCase() +
        parts[1].charAt(0).toUpperCase()
    );
}

async function loadProfile() {
    try {
        const res = await fetch('/api/auth/me', {
            credentials: 'include'
        });

        if (res.status === 401) {
            showToast('Please log in to access profile.', 'error');
            window.location.href = '/login.html';
            return;
        }

        const data = await res.json();

        if (!res.ok || data.status !== 'success' || !data.user) {
            throw new Error(data.message || 'Failed to load profile');
        }

        document.getElementById('profileName').value = data.user.name || '';
        document.getElementById('profileEmail').value = data.user.email || '';
        document.getElementById('profilePhone').value = data.user.phone || '';
        document.getElementById('profileAddress').value = data.user.address || '';

        const avatarEl = document.getElementById('profileAvatar');
        const topNameEl = document.getElementById('profileTopName');
        const topEmailEl = document.getElementById('profileTopEmail');

        if (avatarEl) avatarEl.textContent = getInitials(data.user.name);
        if (topNameEl) topNameEl.textContent = data.user.name || 'User Name';
        if (topEmailEl) topEmailEl.textContent = data.user.email || 'user@example.com';
    } catch (err) {
        console.error(err);
        showToast(err.message || 'Failed to load profile', 'error');
    }
}

async function saveProfile(e) {
    e.preventDefault();

    const name = document.getElementById('profileName').value.trim();
    const phone = document.getElementById('profilePhone').value.trim();
    const address = document.getElementById('profileAddress').value.trim();

    if (!name || !phone) {
        showToast('Name and phone are required.', 'info');
        return;
    }

    try {
        const res = await fetch('/api/auth/profile', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ name, phone, address })
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to update profile');
        }

        if (window.addNotification) {
            addNotification(
                'Profile updated',
                'Your profile details were updated successfully.',
                'success'
            );
        }

        showToast('Profile updated successfully!', 'success');
        loadProfile();
    } catch (err) {
        console.error(err);
        showToast(err.message || 'Failed to update profile', 'error');
    }
}

async function changePassword(e) {
    e.preventDefault();

    const currentPassword = document.getElementById('currentPassword').value.trim();
    const newPassword = document.getElementById('newPassword').value.trim();

    if (!currentPassword || !newPassword) {
        showToast('Both password fields are required.', 'info');
        return;
    }

    try {
        const res = await fetch('/api/auth/change-password', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ currentPassword, newPassword })
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to change password');
        }

        if (window.addNotification) {
            addNotification(
                'Password changed',
                'Your account password was changed successfully.',
                'success'
            );
        }

        showToast('Password changed successfully!', 'success');
        document.getElementById('currentPassword').value = '';
        document.getElementById('newPassword').value = '';
    } catch (err) {
        console.error(err);
        showToast(err.message || 'Failed to change password', 'error');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    updateCartSummary();
    loadProfile();

    const profileForm = document.getElementById('profileForm');
    const passwordForm = document.getElementById('passwordForm');

    if (profileForm) {
        profileForm.addEventListener('submit', saveProfile);
    }

    if (passwordForm) {
        passwordForm.addEventListener('submit', changePassword);
    }
});