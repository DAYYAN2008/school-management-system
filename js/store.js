/* ============================================
   Data Store — localStorage Persistence Layer
   ============================================ */

const Store = {
    // Data arrays
    students: [],
    marksheets: [],
    feeRecords: [],
    admins: [],

    // Current session
    currentUser: null,
    currentUserRole: null,

    /**
     * Hash a password using SHA-256 via Web Crypto API.
     * Returns a hex string.
     */
    async hashPassword(plainText) {
        const encoder = new TextEncoder();
        const data = encoder.encode(plainText);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    },

    /**
     * Initialize data from localStorage, or seed defaults.
     * Migrates old btoa-encoded passwords to SHA-256.
     */
    async init() {
        // Load admins
        const storedAdmins = localStorage.getItem('bfss_admins');
        if (storedAdmins) {
            this.admins = JSON.parse(storedAdmins);
        } else {
            // Seed default admins with hashed passwords
            this.admins = [
                {
                    username: 'admin',
                    password: await this.hashPassword('owner123'),
                    role: 'owner',
                    email: 'owner@brightfuture.edu.pk',
                    securityAnswer: 'mathematics',
                    hashType: 'sha256'
                },
                {
                    username: 'admin2',
                    password: await this.hashPassword('admin123'),
                    role: 'admin',
                    email: 'admin2@brightfuture.edu.pk',
                    securityAnswer: 'science',
                    hashType: 'sha256'
                }
            ];
            localStorage.setItem('bfss_admins', JSON.stringify(this.admins));
        }

        // Migrate old btoa passwords if needed
        let migrated = false;
        for (const admin of this.admins) {
            if (!admin.hashType || admin.hashType !== 'sha256') {
                // Old format — we can't reverse btoa to rehash, so reset to a known password
                // This only happens once during migration
                admin.hashType = 'sha256';
                migrated = true;
                // Try to decode btoa password and re-hash it
                try {
                    const decoded = atob(admin.password);
                    admin.password = await this.hashPassword(decoded);
                } catch (e) {
                    // If decode fails, set a temp password
                    admin.password = await this.hashPassword('changeme123');
                }
            }
        }
        if (migrated) this.save();

        // Load other data
        const storedStudents = localStorage.getItem('bfss_students');
        this.students = storedStudents ? JSON.parse(storedStudents) : [];

        const storedMarks = localStorage.getItem('bfss_marksheets');
        this.marksheets = storedMarks ? JSON.parse(storedMarks) : [];

        const storedFees = localStorage.getItem('bfss_feeRecords');
        this.feeRecords = storedFees ? JSON.parse(storedFees) : [];
    },

    /**
     * Persist all data to localStorage.
     */
    save() {
        localStorage.setItem('bfss_admins', JSON.stringify(this.admins));
        localStorage.setItem('bfss_students', JSON.stringify(this.students));
        localStorage.setItem('bfss_marksheets', JSON.stringify(this.marksheets));
        localStorage.setItem('bfss_feeRecords', JSON.stringify(this.feeRecords));
    }
};
