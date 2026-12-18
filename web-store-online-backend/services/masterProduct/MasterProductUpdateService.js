/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : services/masterProduct/MasterProductUpdateService.js
 * Description : Update Master Product Service (Full Update / PUT)
 * Architecture: Enterprise Service Pattern
 * Sprint      : Sprint 22 - Task 22-03.3
 * ----------------------------------------------------------------------
 */

import Repositories from "../../repositories/masterProduct/index.js";
import Mappers from "../../mappers/masterProduct/index.js";
import Validators from "../../validators/masterProduct/index.js";
import Errors from "../../errors/index.js";

const MasterProductUpdateService = {

    /**
     * Fully update a master product by its Business ID (productId).
     *
     * Business Rules:
     * - Product must exist.
     * - Product must not be in DELETED state.
     * - Identity fields (productId, sku, slug) are immutable.
     * - All pricing rules apply identically to create.
     * - categoryId is validated for format only (Sprint 23: cross-module validation).
     *
     * @param {String} productId - Business ID from URL param
     * @param {Object} payload   - HTTP request body
     * @returns {Promise<Object>}
     */
    async execute(productId, payload = {}) {

        /*
        |--------------------------------------------------------------------------
        | Stage 1
        | Locate Existing Product
        |--------------------------------------------------------------------------
        */

        if (!productId || !productId.trim()) {

            throw new Errors.ValidationError(
                "Product ID is required.",
                "productId",
                "PRODUCT_ID_REQUIRED"
            );

        }

        const existing = await Repositories.Read.findByProductId(
            productId.trim().toUpperCase()
        );

        if (!existing) {

            throw new Errors.NotFoundError(
                `Master product with ID '${productId}' not found.`
            );

        }

        if (existing.status === "DELETED") {

            throw new Errors.BusinessRuleError(
                "Cannot update a deleted product."
            );

        }

        /*
        |--------------------------------------------------------------------------
        | Stage 2
        | Request Mapping
        |--------------------------------------------------------------------------
        */

        const updateData = Mappers.Update.toDomain(payload);

        console.log("🔍 [DEBUG SPEC] Hasil Mappers.Update.toDomain -> updateData.specifications:", updateData.specifications);

        /*
        |--------------------------------------------------------------------------
        | Stage 3
        | Build Validation Object
        | Merge existing immutable identity with incoming updatable fields
        | so the full ValidationPipeline can run without errors on identity fields.
        |--------------------------------------------------------------------------
        */

        const validationTarget = {

            // Preserve existing fields (validators need them, e.g. name, category)
            ...(existing.toObject ? existing.toObject() : existing),

            // Preserve generated identity (immutable, highest priority)
            productId: existing.productId,
            sku:       existing.sku,
            slug:      existing.slug,

            // Apply incoming changes last (override existing for updatable fields)
            ...updateData

        };

        Validators.Pipeline.validate(validationTarget);

        /*
        |--------------------------------------------------------------------------
        | Stage 4
        | Uniqueness Check (Product Name)
        | If name changed, ensure no other product has the same name.
        |--------------------------------------------------------------------------
        */

        if (
            updateData.name &&
            updateData.name !== existing.name
        ) {

            const nameConflict = await Repositories.Read.findAll({
                filter: {
                    name:      updateData.name,
                    productId: { $ne: existing.productId }
                },
                limit: 1
            });

            if (nameConflict.length > 0) {

                throw new Errors.ConflictError(
                    "A product with the same name already exists."
                );

            }

        }

        /*
        |--------------------------------------------------------------------------
        | Stage 5
        | Persistence
        |--------------------------------------------------------------------------
        */

        console.log("🔍 [DEBUG SPEC] Kirim ke Repository.Update.updateById -> updateData.specifications:", updateData.specifications);

        const updated = await Repositories.Update.updateById(
            existing._id,
            updateData
        );

        console.log("🔍 [DEBUG SPEC] Hasil dari database SETELAH update -> updated.specifications:", updated?.specifications);

        /*
        |--------------------------------------------------------------------------
        | Stage 6
        | Response Mapping
        |--------------------------------------------------------------------------
        */

        return Mappers.Response.toResponse(updated);

    }

};

Object.freeze(MasterProductUpdateService);

export default MasterProductUpdateService;
