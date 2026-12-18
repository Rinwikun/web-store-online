import { randomUUID } from 'node:crypto';
import { createSupabaseModel } from './supabase-model.js';

function productTransform(product) {
    const result = { ...product };
    result.isLowStock = Number(result.stock || 0) <= Number(result.minimumStock || 0);
    result.availableStock = Math.max(0, Number(result.stock || 0) - Number(result.reservedStock || 0));
    const sellingPrice = Number(result.sellingPrice || 0);
    const offerPrice = Number(result.offerPrice || 0);
    result.hasDiscount = offerPrice > 0 && offerPrice < sellingPrice;
    result.discountPercentage = result.hasDiscount ? Math.round(((sellingPrice - offerPrice) / sellingPrice) * 100) : 0;
    return result;
}

const MasterProduct = createSupabaseModel({
    name: 'MasterProduct',
    collection: 'master_products',
    defaults: () => ({
        uuid: randomUUID(), categoryId: null, category: null, categoryCode: null, brandId: null, brand: null,
        supplierId: null, supplier: null, purchasePrice: 0, sellingPrice: 0, offerPrice: 0,
        minimumOfferPrice: 0, stock: 0, reservedStock: 0, minimumStock: 0, status: 'DRAFT',
        shortDescription: '', description: '', specifications: [], thumbnail: '', gallery: [], videoUrl: '',
        featured: false, badges: [], visibility: 'PUBLIC', isPublished: false, deletedAt: null,
    }),
    transform: productTransform,
});

MasterProduct.findActive = function () { return this.find({ deletedAt: null }); };
MasterProduct.findDeleted = function () { return this.find({ deletedAt: { $ne: null } }); };
MasterProduct.prototype.softDelete = function () { this.deletedAt = new Date().toISOString(); return this.save(); };
MasterProduct.prototype.restore = function () { this.deletedAt = null; return this.save(); };

export default MasterProduct;
