/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : mappers/masterProduct/MasterProductCreateMapper.js
 * Description : Create Request → Domain Mapper
 * Architecture: Enterprise Mapper Pattern
 * Sprint      : Sprint 22 - Task 22-06.1
 * ----------------------------------------------------------------------
 */

const MasterProductCreateMapper = {

    /**
     * Map HTTP request payload into domain object.
     *
     * @param {Object} payload
     * @returns {Object}
     */
    toDomain(payload = {}) {

        const name = (payload.name || payload.productName)?.trim();
        const barcode = payload.barcode?.trim();
        const categoryId = payload.categoryId ?? payload.category ?? payload.categoryCode ?? null;
        const category = (payload.category || payload.categoryCode || payload.categoryId)?.trim?.() ?? null;
        const categoryCode = (payload.categoryCode || payload.category)?.trim?.() ?? null;
        const brand = (payload.brand || payload.brandName || payload.brandId)?.trim?.() ?? null;
        const supplier = (payload.supplier || payload.supplierName || payload.supplierId)?.trim?.() ?? null;

        let gallery = payload.gallery || [];
        if (typeof gallery === "string") {
            try { gallery = JSON.parse(gallery); } catch { gallery = []; }
        }
        let specifications = payload.specifications || [];
        if (typeof specifications === "string") {
            try { specifications = JSON.parse(specifications); } catch { specifications = []; }
        }
        let shipping = payload.shipping;
        if (typeof shipping === "string") {
            try { shipping = JSON.parse(shipping); } catch { shipping = null; }
        }

        const data = {

            ...payload,

            name: name,
            productName: name,
            categoryId,
            category,
            categoryCode,
            brand,
            supplier,
            description: payload.description?.trim(),
            shortDescription: payload.shortDescription?.trim(),
            thumbnail: payload.thumbnail || payload.image || "",
            gallery: Array.isArray(gallery) ? gallery : [],
            specifications: Array.isArray(specifications)
                ? specifications.filter((s) => s && s.name && s.value)
                : [],
            videoUrl: payload.videoUrl || "",
            purchasePrice: Number(payload.purchasePrice) || 0,
            sellingPrice: Number(payload.sellingPrice) || 0,
            offerPrice: Number(payload.offerPrice) || 0,
            minimumOfferPrice: Number(payload.minimumOfferPrice) || 0,
            stock: Number(payload.stock) || 0,
            minimumStock: Number(payload.minimumStock) || 0

        };

        if (barcode) {
            data.barcode = barcode;
        } else {
            delete data.barcode;
        }
        if (shipping && typeof shipping === "object") {
            data.shipping = shipping;
        } else if (
            payload.weight !== undefined ||
            payload.length !== undefined ||
            payload.width  !== undefined ||
            payload.height !== undefined
        ) {
            data.shipping = {
                weight: Number(payload.weight) || 0,
                length: Number(payload.length) || 0,
                width:  Number(payload.width)  || 0,
                height: Number(payload.height) || 0,
                weightUnit: payload.weightUnit || "g",
                dimensionUnit: payload.dimensionUnit || "cm"
            };
        }

        return data;

    }

};

Object.freeze(MasterProductCreateMapper);

export default MasterProductCreateMapper;
