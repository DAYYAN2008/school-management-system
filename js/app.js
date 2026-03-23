/* ============================================
   App Module — Initialization & Event Wiring
   ============================================ */

const App = {
    /**
     * Initialize the entire application.
     */
    async init() {
        // 1. Load data from localStorage
        await Store.init();

        // 2. Check for existing session
        if (Auth.checkSession()) {
            this.showMainApp();
        } else {
            $('loginPage').style.display = 'flex';
        }

        // 3. Wire up all event listeners
        this.bindEvents();
    },

    /**
     * Show the main dashboard.
     */
    showMainApp() {
        $('loginPage').style.display = 'none';
        $('mainApp').style.display = 'block';
        $('adminName').innerText = Store.currentUser;
        $('adminRoleBadge').innerText = `(${Store.currentUserRole})`;

        // Owner-only features
        const isOwner = Store.currentUserRole === 'owner';
        $('createAdminBtn').style.display = isOwner ? 'inline-flex' : 'none';

        // Render all content
        this.renderAll();
    },

    /**
     * Render all tabs.
     */
    renderAll() {
        Students.render();
        Students.renderSelects();
        Marks.renderHistory();
        Fees.renderHistory();
        if (Store.currentUserRole === 'owner') {
            Admins.renderList();
        }
    },

    /**
     * Bind all DOM event listeners.
     */
    bindEvents() {
        // --- Login ---
        $('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await Auth.login($('username').value, $('password').value);
        });

        // --- Logout ---
        $('logoutBtnMain').onclick = () => Auth.logout();

        // --- Student Form ---
        $('studentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            Students.save();
        });

        // --- Search Students ---
        $('searchStudent').addEventListener('input', () => Students.render());

        // --- Save Marks ---
        $('saveMarksBtn').onclick = () => Marks.save();

        // --- Record Fee ---
        $('recordFeeBtn').onclick = () => Fees.save();

        // --- Create Admin ---
        $('createAdminSubmitBtn').onclick = () => Admins.create();

        // --- Create Admin Tab Shortcut ---
        $('createAdminBtn').onclick = () => {
            document.querySelector("[data-tab='admins']").click();
        };

        // --- Change Password Modal ---
        $('changePasswordBtnHeader').onclick = () => {
            $('changePwdModal').style.display = 'flex';
        };

        $('changePasswordBtn').onclick = async () => {
            const current = $('currentPassword').value;
            const newPwd = $('newPassword').value;
            const confirmPwd = $('confirmPassword').value;

            if (!current || !newPwd || !confirmPwd) {
                showToast('Please fill in all password fields', 'error');
                return;
            }
            if (newPwd !== confirmPwd) {
                showToast("Passwords don't match", 'error');
                return;
            }

            if (await Auth.changePassword(current, newPwd)) {
                $('changePwdModal').style.display = 'none';
                $('currentPassword').value = '';
                $('newPassword').value = '';
                $('confirmPassword').value = '';
            }
        };

        $('closeChangePwdModal').onclick = () => {
            $('changePwdModal').style.display = 'none';
        };

        // --- Forgot Password Modal ---
        $('forgotPasswordLink').onclick = (e) => {
            e.preventDefault();
            // Reset modal state
            $('securityQuestion').style.display = 'none';
            $('resetMessage').style.display = 'none';
            $('resetUsername').value = '';
            $('resetEmail').value = '';
            $('securityAnswer').value = '';
            $('sendResetBtn').dataset.step = 'verify-user';
            $('forgotModal').style.display = 'flex';
        };

        $('sendResetBtn').onclick = async () => {
            const username = $('resetUsername').value.trim();
            const email = $('resetEmail').value.trim();

            if (!username || !email) {
                showToast('Please enter both username and email', 'error');
                return;
            }

            const step = $('sendResetBtn').dataset.step;

            if (step === 'verify-user') {
                // Step 1: Verify username + email → show security question
                await Auth.forgotPassword(username, email, null);
            } else if (step === 'verify-answer') {
                // Step 2: Verify answer → reset password
                const answer = $('securityAnswer').value.trim();
                if (!answer) {
                    showToast('Please answer the security question', 'error');
                    return;
                }
                await Auth.forgotPassword(username, email, answer);
            }
        };

        $('closeModalBtn').onclick = () => {
            $('forgotModal').style.display = 'none';
            $('resetMessage').style.display = 'none';
        };

        // --- Tab Switching ---
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.onclick = () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
                $(`${btn.dataset.tab}Tab`).classList.add('active');
            };
        });

        // --- Close modals on backdrop click ---
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });

        // --- Close modals on Escape key ---
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal').forEach(modal => {
                    modal.style.display = 'none';
                });
            }
        });
    }
};

// --- Bootstrap the Application ---
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
