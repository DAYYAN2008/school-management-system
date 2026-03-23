/* ============================================
   Admins Module — CRUD + Rendering
   ============================================ */

const Admins = {
    /**
     * Create a new admin with validation.
     */
    async create() {
        const username = $('newAdminUser').value.trim();
        const password = $('newAdminPass').value;
        const email = $('newAdminEmail').value.trim();
        const securityAnswer = $('newAdminSecurity').value.trim();
        const role = $('newAdminRole').value;

        // Validation
        if (!username || !password) {
            showToast('Username and password are required', 'error');
            return;
        }
        if (username.length < 3) {
            showToast('Username must be at least 3 characters', 'error');
            return;
        }
        if (password.length < 6) {
            showToast('Password must be at least 6 characters', 'error');
            return;
        }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }
        if (Store.admins.find(a => a.username === username)) {
            showToast('Username already exists', 'error');
            return;
        }

        const hashedPassword = await Store.hashPassword(password);

        Store.admins.push({
            username,
            password: hashedPassword,
            role,
            email,
            securityAnswer: securityAnswer.toLowerCase(),
            hashType: 'sha256'
        });

        Store.save();
        this.renderList();

        // Clear form
        $('newAdminUser').value = '';
        $('newAdminPass').value = '';
        $('newAdminEmail').value = '';
        $('newAdminSecurity').value = '';

        showToast(`Admin "${sanitize(username)}" created successfully`);
    },

    /**
     * Delete an admin account (owner cannot be deleted).
     */
    delete(username) {
        if (username === 'admin') {
            showToast('Cannot delete the owner account!', 'error');
            return;
        }
        if (!confirm(`Delete admin "${username}"? This action cannot be undone.`)) return;

        Store.admins = Store.admins.filter(a => a.username !== username);
        Store.save();
        this.renderList();
        showToast('Admin deleted');
    },

    /**
     * Render the list of all admins.
     */
    renderList() {
        const list = $('adminsList');

        if (!Store.admins.length) {
            list.innerHTML = '<div class="empty-state"><p>No administrators found.</p></div>';
            return;
        }

        list.innerHTML = Store.admins.map(a => `
            <div class="admin-card">
                <div>
                    <strong>${sanitize(a.username)}</strong><br>
                    <small>${sanitize(a.role)} | Email: ${sanitize(a.email || 'Not set')}</small>
                </div>
                ${a.username !== 'admin'
                    ? `<button onclick="Admins.delete('${sanitize(a.username)}')" class="btn btn-danger btn-sm">Delete</button>`
                    : '<span class="owner-label">Owner Account</span>'}
            </div>
        `).join('');
    }
};
