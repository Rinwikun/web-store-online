import bcryptjs from 'bcryptjs';
import { createSupabaseModel } from './supabase-model.js';

const AdminBase = createSupabaseModel({
    name: 'Admin',
    collection: 'admins',
    defaults: () => ({ role: 'admin' }),
    beforeSave: async (document) => {
        if (document.password && !/^\$2[aby]\$/.test(document.password)) {
            document.password = await bcryptjs.hash(document.password, 10);
        }
    },
});

AdminBase.prototype.matchPassword = async function (enteredPassword) {
    if (!this.password || !enteredPassword) return false;
    if (/^\$2[aby]\$/.test(this.password)) return bcryptjs.compare(enteredPassword, this.password);
    if (this.password !== enteredPassword) return false;
    await this.save();
    return true;
};

export default AdminBase;
