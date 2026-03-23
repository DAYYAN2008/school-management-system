/* ============================================
   Students Module — CRUD + Rendering
   ============================================ */

const Students = {
    /**
     * Render the students table, applying search filter.
     */
    render() {
        const search = ($('searchStudent')?.value || '').toLowerCase();
        const filtered = Store.students.filter(s =>
            (s.name || '').toLowerCase().includes(search) ||
            (s.rollNo || '').toLowerCase().includes(search) ||
            (s.class || '').toLowerCase().includes(search)
        );

        const tbody = $('studentsTableBody');
        if (!filtered.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No students found. Register a student above.</td></tr>';
            return;
        }

        tbody.innerHTML = filtered.map(s => `<tr>
            <td>${sanitize(s.rollNo) || '-'}</td>
            <td>${sanitize(s.name)}</td>
            <td>${sanitize(s.class)}</td>
            <td>${sanitize(s.section) || '-'}</td>
            <td>${sanitize(s.parentContact) || '-'}</td>
            <td class="action-icons">
                <i class="fas fa-edit" title="Edit" onclick="Students.edit('${sanitize(s.id)}')"></i>
                <i class="fas fa-trash" title="Delete" onclick="Students.delete('${sanitize(s.id)}')"></i>
            </td>
        </tr>`).join('');
    },

    /**
     * Populate student dropdowns in marks and fees tabs.
     */
    renderSelects() {
        const options = Store.students.map(s =>
            `<option value="${sanitize(s.id)}">${sanitize(s.name)} (${sanitize(s.class)})</option>`
        ).join('');
        const defaultOption = '<option value="">Select Student</option>';
        $('marksStudentSelect').innerHTML = defaultOption + options;
        $('feeStudentSelect').innerHTML = defaultOption + options;
    },

    /**
     * Save a student from the form. Handles both create and update.
     */
    save() {
        const name = $('studentName').value.trim();
        const studentClass = $('studentClass').value;

        // Validation
        if (!name) {
            showToast('Student name is required', 'error');
            return;
        }
        if (!studentClass) {
            showToast('Class is required', 'error');
            return;
        }

        const id = $('editStudentId').value || Date.now().toString();
        const student = {
            id,
            name,
            fatherName: $('fatherName').value.trim(),
            class: studentClass,
            section: $('section').value.trim(),
            rollNo: $('rollNo').value.trim(),
            dob: $('dob').value,
            parentContact: $('parentContact').value.trim(),
            email: $('studentEmail').value.trim()
        };

        // Validate phone number format (if provided)
        if (student.parentContact && !/^[\d\s\-+()]{7,15}$/.test(student.parentContact)) {
            showToast('Please enter a valid phone number', 'error');
            return;
        }

        // Validate email format (if provided)
        if (student.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }

        if ($('editStudentId').value) {
            // Update existing
            const index = Store.students.findIndex(s => s.id === id);
            if (index !== -1) Store.students[index] = student;
        } else {
            // Create new
            Store.students.push(student);
        }

        Store.save();
        $('studentForm').reset();
        $('editStudentId').value = '';
        this.render();
        this.renderSelects();
        showToast('Student saved successfully');
    },

    /**
     * Load a student into the form for editing.
     */
    edit(id) {
        const s = Store.students.find(s => s.id === id);
        if (!s) return;

        $('editStudentId').value = s.id;
        $('studentName').value = s.name;
        $('fatherName').value = s.fatherName || '';
        $('studentClass').value = s.class;
        $('section').value = s.section || '';
        $('rollNo').value = s.rollNo || '';
        $('dob').value = s.dob || '';
        $('parentContact').value = s.parentContact || '';
        $('studentEmail').value = s.email || '';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('Editing student — make changes and save');
    },

    /**
     * Delete a student after confirmation.
     */
    delete(id) {
        if (!confirm('Delete this student? This will also remove their marks and fee records.')) return;

        Store.students = Store.students.filter(s => s.id !== id);
        // Also clean up related records
        Store.marksheets = Store.marksheets.filter(m => m.studentId !== id);
        Store.feeRecords = Store.feeRecords.filter(f => f.studentId !== id);
        Store.save();

        this.render();
        this.renderSelects();
        Marks.renderHistory();
        Fees.renderHistory();
        showToast('Student and related records deleted');
    }
};
