/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : mappers/masterProduct/MasterProductResponseMapper.js
 * Description : Domain → API Response Mapper
 * Architecture: Enterprise Mapper Pattern
 * Sprint      : Sprint 22 - Task 22-06.2
 * ----------------------------------------------------------------------
 */

const MasterProductResponseMapper = {

    /**
     * Convert Mongoose document or domain object into API response DTO.
     *
     * @param {Object} entity
     * @returns {Object|null}
     */
    toResponse(entity) {

        if (!entity) {
            return null;
        }

        const doc = typeof entity.toObject === "function" ? entity.toObject() : entity;

        return {

            id: doc._id,

            uuid: doc.uuid,

            productId: doc.productId,

            internalId: doc.productId,

            sku: doc.sku,

            slug: doc.slug,

            name: doc.name,

            productName: doc.name,

            brand: doc.brand || doc.brandId,

            categoryId: doc.categoryId,

            category: doc.category || doc.categoryId,

            description: doc.description,

            shortDescription: doc.shortDescription,

            specifications: doc.specifications,

            // Pricing
            purchasePrice: doc.purchasePrice,

            sellingPrice: doc.sellingPrice,

            offerPrice: doc.offerPrice,

            minimumOfferPrice: doc.minimumOfferPrice,

            // Inventory
            stock: doc.stock,

            minimumStock: doc.minimumStock,

            reservedStock: doc.reservedStock,

            // Media
            thumbnail: doc.thumbnail,

            image: doc.thumbnail,

            gallery: doc.gallery,

            videoUrl: doc.videoUrl,

            // Shipping
            shipping: doc.shipping,

            // Catalog
            featured: doc.featured,

            badges: doc.badges,

            visibility: doc.visibility,

            isPublished: doc.isPublished,

            // SEO
            seo: doc.seo,

            // Status
            status: doc.status,

            isLowStock: doc.isLowStock,

            availableStock: doc.availableStock,

            discountPercentage: doc.discountPercentage,

            hasDiscount: doc.hasDiscount,

            // Timestamps
            createdAt: doc.createdAt,

            updatedAt: doc.updatedAt,

            deletedAt: doc.deletedAt

        };

    }

};

Object.freeze(MasterProductResponseMapper);

export default MasterProductResponseMapper;