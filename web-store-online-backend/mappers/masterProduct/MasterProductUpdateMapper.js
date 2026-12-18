/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : mappers/masterProduct/MasterProductUpdateMapper.js
 * Description : Update Request → Domain Mapper
 * Architecture: Enterprise Mapper Pattern
 * Sprint      : Sprint 22 - Task 22-06.3
 * ----------------------------------------------------------------------
 */

const MasterProductUpdateMapper = {

    /**
     * Map HTTP PUT request payload into a domain update object.
     * Only maps fields that are allowed to be updated.
     * Identity fields (productId, sku, slug, secretKey) are immutable.
     *
     * @param {Object} payload
     * @returns {Object}
     */
    toDomain(payload = {}) {

        const name = (payload.name || payload.productName)?.trim?.();
        const barcode = payload.barcode?.trim?.();
        const categoryId = payload.categoryId ?? payload.category ?? payload.categoryCode ?? undefined;
        const category = (payload.category || payload.categoryCode || payload.categoryId)?.trim?.();
        const categoryCode = (payload.categoryCode || payload.category)?.trim?.();
        const brand = (payload.brand || payload.brandName || payload.brandId)?.trim?.();
        const supplier = (payload.supplier || payload.supplierName || payload.supplierId)?.trim?.();

        const data = {};

        if (name !== undefined) {
            data.name = name;
            data.productName = name;
        }
        if (categoryId !== undefined) data.categoryId = categoryId;
        if (category !== undefined && category !== null) data.category = category;
        if (categoryCode !== undefined && categoryCode !== null) data.categoryCode = categoryCode;
        if (brand !== undefined && brand !== null) data.brand = brand;
        if (supplier !== undefined && supplier !== null) data.supplier = supplier;
        if (payload.description !== undefined) data.description = payload.description?.trim?.();
        if (payload.shortDescription !== undefined) data.shortDescription = payload.shortDescription?.trim?.();
        if (payload.thumbnail !== undefined) data.thumbnail = payload.thumbnail;
        if (payload.image !== undefined) data.thumbnail = payload.image;
        if (payload.videoUrl !== undefined) data.videoUrl = payload.videoUrl;
        if (payload.gallery !== undefined) {
            try { data.gallery = typeof payload.gallery === "string" ? JSON.parse(payload.gallery) : payload.gallery; }
            catch { data.gallery = []; }
        }
        if (payload.specifications !== undefined) {
            console.log("🔍 [DEBUG SPEC] UpdateMapper menerima payload.specifications:", payload.specifications);
            try {
                const parsed = typeof payload.specifications === "string"
                    ? JSON.parse(payload.specifications)
                    : payload.specifications;
                data.specifications = Array.isArray(parsed)
                    ? parsed.filter((s) => s && s.name && s.value)
                    : [];
            } catch (err) {
                console.log("🔍 [DEBUG SPEC] GAGAL parse JSON specifications:", err.message);
                data.specifications = [];
            }
        } else {
            console.log("🔍 [DEBUG SPEC] payload.specifications UNDEFINED (field ini tidak terkirim sama sekali dari frontend)");
        }
        if (barcode !== undefined && barcode !== null && barcode !== "") data.barcode = barcode;
        if (payload.status !== undefined) data.status = payload.status;
        if (payload.isPublished !== undefined) data.isPublished = payload.isPublished;
        if (payload.visibility !== undefined) data.visibility = payload.visibility;
        if (payload.featured !== undefined) data.featured = payload.featured;

        if (payload.purchasePrice !== undefined) {
            data.purchasePrice = Number(payload.purchasePrice) || 0;
        }
        if (payload.sellingPrice !== undefined) {
            data.sellingPrice = Number(payload.sellingPrice) || 0;
        }
        if (payload.offerPrice !== undefined) {
            data.offerPrice = Number(payload.offerPrice) || 0;
        }
        if (payload.minimumOfferPrice !== undefined) {
            data.minimumOfferPrice = Number(payload.minimumOfferPrice) || 0;
        }

        if (payload.stock !== undefined) {
            data.stock = Number(payload.stock) || 0;
        }
        if (payload.minimumStock !== undefined) {
            data.minimumStock = Number(payload.minimumStock) || 0;
        }
        if (payload.reservedStock !== undefined) {
            data.reservedStock = Number(payload.reservedStock) || 0;
        }

        let shippingNeedsUpdate = false;
        const shippingUpdate = {};
        if (payload.shipping && typeof payload.shipping === "object") {
            data.shipping = payload.shipping;
        } else {
            if (payload.weight !== undefined) { shippingUpdate.weight = Number(payload.weight) || 0; shippingNeedsUpdate = true; }
            if (payload.length !== undefined) { shippingUpdate.length = Number(payload.length) || 0; shippingNeedsUpdate = true; }
            if (payload.width  !== undefined) { shippingUpdate.width  = Number(payload.width)  || 0; shippingNeedsUpdate = true; }
            if (payload.height !== undefined) { shippingUpdate.height = Number(payload.height) || 0; shippingNeedsUpdate = true; }
            if (payload.weightUnit !== undefined)    { shippingUpdate.weightUnit    = payload.weightUnit;    shippingNeedsUpdate = true; }
            if (payload.dimensionUnit !== undefined) { shippingUpdate.dimensionUnit = payload.dimensionUnit; shippingNeedsUpdate = true; }
            if (shippingNeedsUpdate) {
                data.shipping = shippingUpdate;
            }
        }

        return data;

    }

};

Object.freeze(MasterProductUpdateMapper);

export default MasterProductUpdateMapper;
