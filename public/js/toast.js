(function() {
    function createToastContainer() {
        let container = document.getElementById('toastContainer');

        if (!container) {
            container = document.createElement('div');
            container.id = 'toastContainer';
            container.style.position = 'fixed';
            container.style.top = '20px';
            container.style.right = '20px';
            container.style.display = 'flex';
            container.style.flexDirection = 'column';
            container.style.gap = '12px';
            container.style.zIndex = '9999';
            container.style.maxWidth = '360px';
            document.body.appendChild(container);
        }

        return container;
    }

    function getToastStyles(type) {
        if (type === 'success') {
            return {
                bg: '#dcfce7',
                border: '#22c55e',
                color: '#166534',
                icon: '✅'
            };
        }

        if (type === 'error') {
            return {
                bg: '#fee2e2',
                border: '#ef4444',
                color: '#991b1b',
                icon: '❌'
            };
        }

        return {
            bg: '#dbeafe',
            border: '#3b82f6',
            color: '#1e3a8a',
            icon: 'ℹ️'
        };
    }

    function showToast(message, type = 'info') {
        const container = createToastContainer();
        const styles = getToastStyles(type);

        const toast = document.createElement('div');
        toast.style.background = styles.bg;
        toast.style.border = `1px solid ${styles.border}`;
        toast.style.color = styles.color;
        toast.style.padding = '14px 16px';
        toast.style.borderRadius = '14px';
        toast.style.boxShadow = '0 10px 24px rgba(15, 23, 42, 0.12)';
        toast.style.display = 'flex';
        toast.style.alignItems = 'flex-start';
        toast.style.gap = '10px';
        toast.style.fontSize = '14px';
        toast.style.fontWeight = '500';
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-8px)';
        toast.style.transition = 'all 0.25s ease';

        toast.innerHTML = `
            <div style="font-size:16px; line-height:1;">${styles.icon}</div>
            <div style="flex:1;">${message}</div>
            <button style="
                background:none;
                border:none;
                color:${styles.color};
                cursor:pointer;
                font-size:16px;
                line-height:1;
                padding:0;
            ">×</button>
        `;

        const closeBtn = toast.querySelector('button');
        closeBtn.addEventListener('click', () => {
            removeToast(toast);
        });

        container.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        });

        setTimeout(() => {
            removeToast(toast);
        }, 3000);
    }

    function removeToast(toast) {
        if (!toast || !toast.parentNode) return;

        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-8px)';

        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 250);
    }

    window.showToast = showToast;
})();