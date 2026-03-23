/* ============================================
   Utility Functions
   ============================================ */

/**
 * Shorthand for document.getElementById
 */
function $(id) {
    return document.getElementById(id);
}

/**
 * Sanitize a string to prevent XSS injection.
 * Escapes HTML special characters.
 */
function sanitize(str) {
    if (str == null) return '';
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(String(str)));
    return div.innerHTML;
}

/**
 * Display a toast notification.
 * @param {string} message - The message text
 * @param {'success'|'error'} type - Toast type
 */
function showToast(message, type = 'success') {
    // Remove any existing toasts
    document.querySelectorAll('.toast').forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = 'toast' + (type === 'error' ? ' toast-error' : '');

    const icon = type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle';
    toast.innerHTML = `<i class="fas ${icon}"></i> ${sanitize(message)}`;

    document.body.appendChild(toast);
    setTimeout(() => {
        if (toast.parentNode) toast.remove();
    }, 3000);
}
