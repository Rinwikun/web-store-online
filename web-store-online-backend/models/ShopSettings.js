import { createSupabaseModel } from './supabase-model.js';

const ShopSettings = createSupabaseModel({
    name: 'ShopSettings',
    collection: 'shop_settings',
    defaults: () => ({
        singleton: 'SHOP_SETTINGS', shopName: 'WEB STORE ONLINE', waNumber: '', address: '',
        bankName: '', accountNumber: '', accountHolder: '', isActive: true,
    }),
});

ShopSettings.getSingleton = async function () {
    let settings = await this.findOne({ singleton: 'SHOP_SETTINGS' });
    if (!settings) settings = await this.create({ singleton: 'SHOP_SETTINGS' });
    return settings;
};

export default ShopSettings;
