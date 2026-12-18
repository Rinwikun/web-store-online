import bcryptjs from 'bcryptjs';
import { createSupabaseModel } from './supabase-model.js';

const Customer = createSupabaseModel({
    name: 'Customer',
    collection: 'customers',
    defaults: () => ({ email: '', phone: '', address: '', district: '', password: '', status: 'ACTIVE', deletedAt: null }),
    beforeSave: async (document) => {
        if (!document.customerId) {
            const count = await Customer.countDocuments();
            document.customerId = `CUST-${String(count + 1).padStart(6, '0')}`;
        }
        if (document.password && !/^\$2[aby]\$/.test(document.password)) {
            document.password = await bcryptjs.hash(document.password, 10);
        }
    },
});

Customer.findActive = function (filter = {}) {
    return this.find({ deletedAt: null, ...filter }).sort({ createdAt: -1 });
};
Customer.prototype.matchPassword = async function (enteredPassword) {
    return Boolean(this.password && enteredPassword && await bcryptjs.compare(enteredPassword, this.password));
};

export default Customer;
