/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : services/masterProduct/MasterProductDeleteService.js
 * Description : Soft Delete Master Product Service
 * Architecture: Enterprise Service Pattern
 * Sprint      : Sprint 22 - Task 22-03.4
 * ----------------------------------------------------------------------
 */

import Repositories from "../../repositories/masterProduct/index.js";
import Errors from "../../errors/index.js";

const MasterProductDeleteService = {

    /**
     * Soft delete a master product by its Business ID (productId).
     *
     * Business Rules:
     * - Product must exist.
     * - Product must not already be deleted.
     * - Soft delete sets status to DELETED and stamps deletedAt.
     * - Data is preserved for audit and future restoration.
     *
     * @param {String} productId - Business ID from URL param
     * @returns {Promise<Object>} - { message, productId }
     */
    async execute(productId) {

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

        /*
        |--------------------------------------------------------------------------
        | Stage 2
        | Business Rule: Already Deleted Guard
        |--------------------------------------------------------------------------
        */

        if (existing.status === "DELETED") {

            throw new Errors.BusinessRuleError(
                "Product has already been deleted."
            );

        }

        /*
        |--------------------------------------------------------------------------
        | Stage 3
        | Soft Delete
        |--------------------------------------------------------------------------
        */

        await Repositories.Delete.softDelete(existing._id);

        /*
        |--------------------------------------------------------------------------
        | Stage 4
        | Return Acknowledgement (no entity data — product is deleted)
        |--------------------------------------------------------------------------
        */

        return {
            message:   "Master product deleted successfully.",
            productId: existing.productId
        };

    }

};

Object.freeze(MasterProductDeleteService);

export default MasterProductDeleteService;
