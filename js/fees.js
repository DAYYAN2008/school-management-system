/* ============================================
   Fees Module — Recording + Rendering
   ============================================ */

const Fees = {
    /**
     * Record a fee payment with validation.
     */
    save() {
        const studentId = $('feeStudentSelect').value;
        if (!studentId) {
            showToast('Please select a student', 'error');
            return;
        }

        const amount = parseFloat($('paidAmountFee').value);
        const month = $('feeMonth').value;
        const monthlyFee = parseFloat($('monthlyFee').value);

        // Validation
        if (!month) {
            showToast('Please select a month', 'error');
            return;
        }
        if (isNaN(monthlyFee) || monthlyFee <= 0) {
            showToast('Monthly fee must be a positive number', 'error');
            return;
        }
        if (isNaN(amount) || amount <= 0) {
            showToast('Amount paid must be a positive number', 'error');
            return;
        }
        if (amount > monthlyFee) {
            showToast('Amount paid exceeds the monthly fee', 'error');
            return;
        }

        let status;
        if (amount >= monthlyFee) {
            status = 'Paid';
        } else if (amount > 0) {
            status = 'Partial';
        } else {
            status = 'Unpaid';
        }

        const feeRecord = {
            id: Date.now().toString(),
            studentId,
            amount,
            month,
            monthlyFee,
            status,
            date: new Date().toISOString()
        };

        Store.feeRecords.push(feeRecord);
        Store.save();

        // Reset form fields
        $('paidAmountFee').value = '';
        $('monthlyFee').value = '';
        $('feeMonth').value = '';

        this.renderHistory();
        showToast('Fee payment recorded successfully');
    },

    /**
     * Render fee history list.
     */
    renderHistory() {
        const list = $('feeHistoryList');

        if (!Store.feeRecords.length) {
            list.innerHTML = '<div class="empty-state"><i class="fas fa-money-bill"></i><p>No fee records yet.</p></div>';
            return;
        }

        list.innerHTML = Store.feeRecords.map(f => {
            const student = Store.students.find(s => s.id === f.studentId);
            const statusClass = f.status === 'Paid' ? 'color: #2c5f2d;' : 'color: #dc3545;';

            return `<div class="history-item">
                <strong>${sanitize(student?.name || 'Unknown Student')}</strong> — ${sanitize(f.month)}
                | Fee: PKR ${sanitize(f.monthlyFee)} | Paid: PKR ${sanitize(f.amount)}
                | Status: <strong style="${statusClass}">${sanitize(f.status)}</strong>
            </div>`;
        }).join('');
    }
};
