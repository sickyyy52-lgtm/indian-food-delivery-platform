function loadCart() {
    try {
        return JSON.parse(localStorage.getItem('swadify_cart')) || { items: [] };
    } catch {
        return { items: [] };
    }
}

function updateCartSummary() {
    const cartSummary = document.getElementById('cartSummary');
    if (!cartSummary) return;

    const cart = loadCart();
    const items = cart.items || [];

    const count = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
    const total = items.reduce((sum, item) => sum + ((Number(item.price) || 0) * (Number(item.quantity) || 1)), 0);

    cartSummary.textContent = `Cart · ${count} item${count !== 1 ? 's' : ''} · ₹${total}`;
}

function setupFaqs() {
    document.querySelectorAll('.faq-question').forEach(btn => {
        btn.addEventListener('click', function() {
            const item = btn.closest('.faq-item');
            if (item) item.classList.toggle('open');
        });
    });
}

async function preloadUser() {
    try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (!res.ok) return;

        const data = await res.json();
        if (!data || data.status !== 'success' || !data.user) return;

        const nameEl = document.getElementById('supportName');
        const emailEl = document.getElementById('supportEmail');

        if (nameEl && !nameEl.value) nameEl.value = data.user.name || '';
        if (emailEl && !emailEl.value) emailEl.value = data.user.email || '';
    } catch (err) {
        console.error(err);
    }
}

async function submitSupport(e) {
    e.preventDefault();

    const name = document.getElementById('supportName').value.trim();
    const email = document.getElementById('supportEmail').value.trim();
    const subject = document.getElementById('supportSubject').value.trim();
    const message = document.getElementById('supportMessage').value.trim();

    if (!name || !email || !subject || !message) {
        showToast('Please fill all support fields.', 'info');
        return;
    }

    try {
        const res = await fetch('/api/support', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name, email, subject, message })
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Failed to submit support request');
        }

        if (window.addNotification) {
            addNotification(
                'Support request submitted',
                'Your support request has been sent successfully.',
                'success'
            );
        }

        showToast('Support request submitted successfully!', 'success');
        document.getElementById('supportSubject').value = '';
        document.getElementById('supportMessage').value = '';
    } catch (err) {
        console.error(err);
        showToast(err.message || 'Failed to submit support request', 'error');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    updateCartSummary();
    setupFaqs();
    preloadUser();

    const form = document.getElementById('supportForm');
    if (form) form.addEventListener('submit', submitSupport);
});