(function() {
    const CART_KEY = 'swadify_cart';

    function loadSiteUi() {
        if (typeof window.initializeSwadifySiteUi === 'function') {
            window.initializeSwadifySiteUi();
            return;
        }

        if (document.querySelector('script[data-swadify-site-ui]')) {
            return;
        }

        const script = document.createElement('script');
        script.src = '/js/site-ui.js';
        script.defer = true;
        script.dataset.swadifySiteUi = 'true';
        document.head.appendChild(script);
    }

    function formatINR(amount) {
        const num = Number(amount) || 0;
        return '₹' + num.toLocaleString('en-IN');
    }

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

    function getInitials(name) {
        if (!name) return 'U';
        const parts = String(name).trim().split(/\s+/).filter(Boolean);

        if (parts.length === 1) {
            return parts[0].charAt(0).toUpperCase();
        }

        return parts[0].charAt(0).toUpperCase() + parts[1].charAt(0).toUpperCase();
    }

    function updateCartSummary() {
        const cartSummary = document.getElementById('cartSummary');
        if (!cartSummary) return;

        const cart = loadCart();
        const items = cart.items || [];

        const count = items.reduce((sum, item) => {
            return sum + (Number(item.quantity) || 1);
        }, 0);

        const total = items.reduce((sum, item) => {
            return sum + ((Number(item.price) || 0) * (Number(item.quantity) || 1));
        }, 0);

        cartSummary.textContent =
            'Cart · ' + count + ' item' + (count !== 1 ? 's' : '') + ' · ' + formatINR(total);

        cartSummary.onclick = function() {
            window.location.href = '/cart.html';
        };

        cartSummary.style.cursor = 'pointer';
    }

    function showLoggedOutState() {
        const authLink = document.getElementById('authLink');
        const signupLink = document.getElementById('signupLink');
        const dashboardLink = document.getElementById('dashboardNavLink');
        const adminLink = document.getElementById('adminNavLink');
        const profileLink = document.getElementById('profileNavLink');
        const logoutBtn = document.getElementById('logoutBtn');
        const avatar = document.getElementById('navbarAvatar');

        if (authLink) authLink.style.display = '';
        if (signupLink) signupLink.style.display = '';
        if (dashboardLink) dashboardLink.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
        if (profileLink) profileLink.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (avatar) avatar.style.display = 'none';
    }

    function showLoggedInState(user) {
        const authLink = document.getElementById('authLink');
        const signupLink = document.getElementById('signupLink');
        const dashboardLink = document.getElementById('dashboardNavLink');
        const adminLink = document.getElementById('adminNavLink');
        const profileLink = document.getElementById('profileNavLink');
        const logoutBtn = document.getElementById('logoutBtn');
        const avatar = document.getElementById('navbarAvatar');

        if (authLink) authLink.style.display = 'none';
        if (signupLink) signupLink.style.display = 'none';
        if (dashboardLink) dashboardLink.style.display = '';
        if (profileLink) profileLink.style.display = '';
        if (logoutBtn) logoutBtn.style.display = '';

        if (adminLink) {
            if (user && user.role && String(user.role).toLowerCase() === 'admin') {
                adminLink.style.display = '';
            } else {
                adminLink.style.display = 'none';
            }
        }

        if (avatar) {
            avatar.style.display = 'inline-flex';
            avatar.textContent = getInitials(user.name);
            avatar.title = user.name || 'User';
        }
    }

    async function checkNavbarAuth() {
        try {
            const res = await fetch('/api/auth/me', {
                credentials: 'include'
            });

            if (!res.ok) {
                showLoggedOutState();
                return;
            }

            const data = await res.json();

            if (!data || data.status !== 'success' || !data.user) {
                showLoggedOutState();
                return;
            }

            showLoggedInState(data.user);

            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn && !logoutBtn.dataset.bound) {
                logoutBtn.dataset.bound = 'true';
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
        } catch (err) {
            console.error('Navbar auth check failed:', err);
            showLoggedOutState();
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadSiteUi();
        updateCartSummary();
        checkNavbarAuth();
    });

    window.updateNavbarCartSummary = updateCartSummary;
})();
