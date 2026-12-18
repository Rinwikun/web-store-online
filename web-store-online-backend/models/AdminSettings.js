import { createSupabaseModel } from './supabase-model.js';

export default createSupabaseModel({
    name: 'AdminSettings',
    collection: 'admin_settings',
    defaults: () => ({ data: {}, updatedBy: null }),
});
