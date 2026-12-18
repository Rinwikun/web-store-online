import { createSupabaseModel } from './supabase-model.js';

const Category = createSupabaseModel({
    name: 'Category',
    collection: 'categories',
    defaults: () => ({
        description: '', icon: 'category', status: 'ACTIVE', productCount: 0,
        filterSchema: [],
        promoBanner: { title: '', headline: '', buttonLabel: '', buttonLink: '', enabled: false },
        deletedAt: null,
    }),
    beforeSave: async (document) => {
        if (!document.categoryId) {
            const count = await Category.countDocuments();
            document.categoryId = `CAT-${String(count + 1).padStart(6, '0')}`;
        }
    },
});

Category.findActive = function () {
    return this.find({ deletedAt: null }).sort({ createdAt: 1 });
};

export default Category;
