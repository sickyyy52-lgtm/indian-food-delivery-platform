(function() {
    const NOTIFICATION_KEY = 'swadify_notifications';

    function getNotifications() {
        try {
            return JSON.parse(localStorage.getItem(NOTIFICATION_KEY)) || [];
        } catch (e) {
            return [];
        }
    }

    function saveNotifications(notifications) {
        localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
    }

    function addNotification(title, message, type = 'info') {
        const notifications = getNotifications();

        notifications.unshift({
            id: Date.now(),
            title,
            message,
            type,
            read: false,
            createdAt: new Date().toISOString()
        });

        saveNotifications(notifications);
        updateNotificationBadge();
        renderNotifications();
    }

    function markAllNotificationsRead() {
        const notifications = getNotifications().map(n => ({
            ...n,
            read: true
        }));
        saveNotifications(notifications);
        updateNotificationBadge();
        renderNotifications();
    }

    function clearNotifications() {
        saveNotifications([]);
        updateNotificationBadge();
        renderNotifications();
    }

    function formatNotificationTime(iso) {
        const d = new Date(iso);
        return d.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function updateNotificationBadge() {
        const notifications = getNotifications();
        const unreadCount = notifications.filter(n => !n.read).length;
        const badge = document.getElementById('notificationBadge');

        if (!badge) return;

        if (unreadCount > 0) {
            badge.style.display = 'inline-flex';
            badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
        } else {
            badge.style.display = 'none';
        }
    }

    function renderNotifications() {
        const list = document.getElementById('notificationList');
        const empty = document.getElementById('notificationEmpty');

        if (!list) return;

        const notifications = getNotifications();

        if (!notifications.length) {
            list.innerHTML = '';
            if (empty) empty.style.display = 'block';
            return;
        }

        if (empty) empty.style.display = 'none';

        list.innerHTML = notifications.map(n => `
            <div class="notification-item ${n.read ? '' : 'unread'}">
                <div class="notification-title">${n.title}</div>
                <div class="notification-message">${n.message}</div>
                <div class="notification-time">${formatNotificationTime(n.createdAt)}</div>
            </div>
        `).join('');
    }

    function toggleNotificationPanel() {
        const panel = document.getElementById('notificationPanel');
        if (!panel) return;

        const isOpen = panel.classList.contains('show');

        if (isOpen) {
            panel.classList.remove('show');
        } else {
            panel.classList.add('show');
            markAllNotificationsRead();
        }
    }

    function setupNotifications() {
        const bellBtn = document.getElementById('notificationBell');
        const markAllBtn = document.getElementById('markAllReadBtn');
        const clearBtn = document.getElementById('clearNotificationsBtn');

        if (bellBtn) {
            bellBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                toggleNotificationPanel();
            });
        }

        if (markAllBtn) {
            markAllBtn.addEventListener('click', function() {
                markAllNotificationsRead();
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', function() {
                clearNotifications();
            });
        }

        document.addEventListener('click', function(e) {
            const panel = document.getElementById('notificationPanel');
            const bellBtn = document.getElementById('notificationBell');

            if (!panel || !bellBtn) return;

            if (!panel.contains(e.target) && !bellBtn.contains(e.target)) {
                panel.classList.remove('show');
            }
        });

        updateNotificationBadge();
        renderNotifications();
    }

    document.addEventListener('DOMContentLoaded', setupNotifications);

    window.addNotification = addNotification;
})();