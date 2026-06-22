(function() {
    const WHATSAPP_NUMBER = '917002810437';
    const WHATSAPP_MESSAGE = 'Hello Swadify, I need assistance with my order.';

    function isAdminPage() {
        const pathname = (window.location.pathname || '').toLowerCase();
        return pathname.startsWith('/admin');
    }

    function getWhatsAppUrl() {
        return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
            WHATSAPP_MESSAGE
        )}`;
    }

    function createFooterMarkup() {
        return `
            <div class="app-footer-top">
                <div class="app-footer-section app-footer-brand-section">
                    <div class="app-footer-brand">Swadify</div>
                    <div class="app-footer-text">Fresh food delivered to your doorstep.</div>
                </div>
                <div class="app-footer-section">
                    <div class="app-footer-heading">Quick Links</div>
                    <div class="app-footer-list">
                        <a href="/">Home</a>
                        <a href="/products.html">Browse Menu</a>
                        <a href="/cart.html">Cart</a>
                        <a href="/support.html">Support</a>
                    </div>
                </div>
                <div class="app-footer-section">
                    <div class="app-footer-heading">Contact Information</div>
                    <div class="app-footer-list">
                        <a href="tel:+917002810437">+91 70028 10437</a>
                        <a href="mailto:support@swadify.com">support@swadify.com</a>
                        <a href="${getWhatsAppUrl()}" target="_blank" rel="noopener noreferrer">WhatsApp Support</a>
                    </div>
                </div>
            </div>
            <div class="app-footer-bottom">© 2026 Swadify. All rights reserved.</div>
        `;
    }

    function ensureFooter() {
        if (isAdminPage()) {
            return;
        }

        let footer = document.querySelector('.app-footer');

        if (!footer) {
            const mountTarget =
                document.querySelector('.app-root') ||
                document.querySelector('.auth-shell');

            if (!mountTarget) {
                return;
            }

            footer = document.createElement('footer');
            footer.className = 'app-footer app-footer-dynamic';
            mountTarget.appendChild(footer);
        }

        footer.innerHTML = createFooterMarkup();
    }

    function ensureWhatsAppButton() {
        const existingButton = document.querySelector('.floating-whatsapp-btn');

        if (isAdminPage()) {
            if (existingButton) {
                existingButton.remove();
            }
            return;
        }

        if (existingButton) {
            return;
        }

        const button = document.createElement('a');
        button.className = 'floating-whatsapp-btn';
        button.href = getWhatsAppUrl();
        button.target = '_blank';
        button.rel = 'noopener noreferrer';
        button.setAttribute('aria-label', 'Chat with Swadify on WhatsApp');
        button.innerHTML = `
            <span class="floating-whatsapp-icon" aria-hidden="true">
                <svg viewBox="0 0 32 32" focusable="false">
                    <path fill="currentColor" d="M19.11 17.2c-.27-.14-1.61-.8-1.86-.89-.25-.09-.43-.14-.61.14-.18.27-.7.89-.86 1.07-.16.18-.32.2-.59.07-.27-.14-1.16-.43-2.2-1.38-.81-.72-1.35-1.61-1.5-1.88-.16-.27-.02-.41.12-.54.12-.12.27-.32.41-.48.14-.16.18-.27.27-.46.09-.18.05-.34-.02-.48-.07-.14-.61-1.47-.84-2.02-.22-.53-.45-.45-.61-.46h-.52c-.18 0-.48.07-.73.34-.25.27-.95.93-.95 2.27s.98 2.63 1.11 2.82c.14.18 1.92 2.93 4.65 4.11.65.28 1.16.45 1.56.58.66.21 1.26.18 1.73.11.53-.08 1.61-.66 1.84-1.3.23-.64.23-1.18.16-1.3-.07-.11-.25-.18-.52-.32Z" />
                    <path fill="currentColor" d="M16.02 3.2c-7.02 0-12.71 5.68-12.71 12.7 0 2.24.58 4.43 1.68 6.36L3.2 28.8l6.72-1.76a12.67 12.67 0 0 0 6.1 1.56h.01c7.01 0 12.7-5.69 12.7-12.71A12.7 12.7 0 0 0 16.02 3.2Zm0 23.26h-.01a10.5 10.5 0 0 1-5.34-1.46l-.38-.23-3.99 1.05 1.06-3.89-.25-.4a10.52 10.52 0 1 1 18.92-5.63c0 5.8-4.72 10.52-10.51 10.52Z" />
                </svg>
            </span>
            <span class="floating-whatsapp-text">WhatsApp Us</span>
        `;

        document.body.appendChild(button);
    }

    function initializeSwadifySiteUi() {
        ensureFooter();
        ensureWhatsAppButton();
    }

    window.initializeSwadifySiteUi = initializeSwadifySiteUi;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeSwadifySiteUi, {
            once: true
        });
    } else {
        initializeSwadifySiteUi();
    }
})();
