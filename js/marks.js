/* ============================================
   Marks Module — Recording + Rendering
   ============================================ */

const Marks = {
    /**
     * Save marks for a student with validation.
     */
    save() {
        const studentId = $('marksStudentSelect').value;
        if (!studentId) {
            showToast('Please select a student', 'error');
            return;
        }

        const totalMarks = parseInt($('totalMarks').value);
        const obtainedMarks = parseInt($('obtainedMarks').value);
        const examType = $('examType').value;

        // Validation
        if (isNaN(totalMarks) || totalMarks <= 0) {
            showToast('Total marks must be a positive number', 'error');
            return;
        }
        if (isNaN(obtainedMarks) || obtainedMarks < 0) {
            showToast('Obtained marks must be zero or a positive number', 'error');
            return;
        }
        if (obtainedMarks > totalMarks) {
            showToast('Obtained marks cannot exceed total marks', 'error');
            return;
        }

        const marksheet = {
            id: Date.now().toString(),
            studentId,
            examType,
            totalMarks,
            obtainedMarks
        };

        Store.marksheets.push(marksheet);
        Store.save();

        // Reset form fields
        $('totalMarks').value = '';
        $('obtainedMarks').value = '';

        this.renderHistory();
        showToast('Marks saved successfully');
    },

    /**
     * Render marks history list.
     */
    renderHistory() {
        const list = $('marksHistoryList');

        if (!Store.marksheets.length) {
            list.innerHTML = '<div class="empty-state"><i class="fas fa-chart-line"></i><p>No marks recorded yet.</p></div>';
            return;
        }

        list.innerHTML = Store.marksheets.map(m => {
            const student = Store.students.find(s => s.id === m.studentId);
            const percentage = m.totalMarks
                ? ((m.obtainedMarks / m.totalMarks) * 100).toFixed(1)
                : 0;
            const grade = this.getGrade(percentage);

            return `<div class="history-item">
                <strong>${sanitize(student?.name || 'Unknown Student')}</strong> — ${sanitize(m.examType)}
                | Marks: ${sanitize(m.obtainedMarks)}/${sanitize(m.totalMarks)}
                (${sanitize(percentage)}%) — Grade: <strong>${sanitize(grade)}</strong>
            </div>`;
        }).join('');
    },

    /**
     * Get letter grade from percentage.
     */
    getGrade(percentage) {
        const pct = parseFloat(percentage);
        if (pct >= 90) return 'A+';
        if (pct >= 80) return 'A';
        if (pct >= 70) return 'B';
        if (pct >= 60) return 'C';
        if (pct >= 50) return 'D';
        return 'F';
    }
};
