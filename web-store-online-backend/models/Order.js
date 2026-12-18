import { createSupabaseModel } from './supabase-model.js';

const Order = createSupabaseModel({
    name: 'Order',
    collection: 'orders',
    defaults: () => ({
        customerEmail: '', customerPhone: '', shippingAddress: '', district: '', items: [],
        paymentStatus: 'PENDING', orderStatus: 'PENDING', transferProof: null,
        cancelReason: '', notes: '', deletedAt: null,
    }),
    beforeSave: async (document) => {
        if (!document.orderId) {
            const count = await Order.countDocuments();
            document.orderId = `TJ-${String(count + 1).padStart(5, '0')}`;
        }
    },
});

Order.findActive = function (filter = {}) {
    return this.find({ deletedAt: null, ...filter }).sort({ createdAt: -1 });
};

export default Order;
