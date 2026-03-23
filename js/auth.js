/* ============================================
   Authentication Module
   ============================================ */

const Auth = {
    /**
     * Attempt to log in with the given credentials.
     * @returns {Promise<boolean>}
     */
    async login(username, password) {
        const hashedPwd = await Store.hashPassword(password);
        const user = Store.admins.find(
            a => a.username === username && a.password === hashedPwd
        );

        if (user) {
            Store.currentUser = username;
            Store.currentUserRole = user.role;
            sessionStorage.setItem('bfss_session', JSON.stringify({
                user: username,
                role: user.role,
                expiry: Date.now() + 86400000 // 24 hours
            }));
            App.showMainApp();
            showToast(`Welcome back, ${sanitize(username)}!`);
            return true;
        }

        $('loginError').style.display = 'block';
        $('loginError').innerText = 'Invalid username or password';
        return false;
    },

    /**
     * Log out: clear session and show login page.
     */
    logout() {
        sessionStorage.clear();
        Store.currentUser = null;
        Store.currentUserRole = null;
        $('loginPage').style.display = 'flex';
        $('mainApp').style.display = 'none';
    },

    /**
     * Check if a valid session exists in sessionStorage.
     * @returns {boolean}
     */
    checkSession() {
        const session = sessionStorage.getItem('bfss_session');
        if (session) {
            const data = JSON.parse(session);
            if (Date.now() < data.expiry) {
                Store.currentUser = data.user;
                Store.currentUserRole = data.role;
                return true;
            }
        }
        return false;
    },

    /**
     * Change the current user's password.
     * @returns {Promise<boolean>}
     */
    async changePassword(currentPwd, newPwd) {
        const user = Store.admins.find(a => a.username === Store.currentUser);
        const currentHash = await Store.hashPassword(currentPwd);

        if (user && user.password === currentHash) {
            if (newPwd.length < 6) {
                showToast('Password must be at least 6 characters', 'error');
                return false;
            }
            user.password = await Store.hashPassword(newPwd);
            Store.save();
            showToast('Password changed successfully!');
            return true;
        }

        showToast('Current password is incorrect!', 'error');
        return false;
    },

    /**
     * Forgot password flow:
     * Step 1: Call with answer=null → verifies username+email, shows security question
     * Step 2: Call with answer → verifies answer, resets password
     */
    async forgotPassword(username, email, answer) {
        const user = Store.admins.find(
            a => a.username === username && a.email === email
        );

        if (!user) {
            showToast('Username or email not found!', 'error');
            return false;
        }

        // Step 1: Verify username+email → show security question
        if (answer === null) {
            $('securityQuestion').style.display = 'block';
            $('sendResetBtn').dataset.step = 'verify-answer';
            showToast('Please answer the security question');
            return 'show-question';
        }

        // Step 2: Verify security answer
        if (answer && answer.toLowerCase() === (user.securityAnswer || '').toLowerCase()) {
            const tempPassword = Math.random().toString(36).substring(2, 10);
            user.password = await Store.hashPassword(tempPassword);
            Store.save();

            $('resetMessage').innerHTML =
                `<i class="fas fa-envelope"></i> Password reset! New password: <strong>${sanitize(tempPassword)}</strong><br>Please login and change your password.`;
            $('resetMessage').style.display = 'block';
            showToast(`Password reset successfully`);
            return true;
        }

        showToast('Incorrect security answer!', 'error');
        return false;
    }
};
