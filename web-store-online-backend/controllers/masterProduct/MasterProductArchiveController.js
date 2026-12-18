/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/masterProduct/MasterProductArchiveController.js
 * Description : Master Product Archive Controller
 * Architecture: Enterprise Controller Pattern
 * Sprint      : Sprint 22 - Task 22-07.7
 * ----------------------------------------------------------------------
 */

import Repositories from "../../repositories/masterProduct/index.js";
import Errors from "../../errors/index.js";
import Mappers from "../../mappers/masterProduct/index.js";

const MasterProductArchiveController = {

    /**
     * PATCH /api/admin/master-products/:id/archive
     * Archive a master product by Business ID (productId).
     * Sets status to ARCHIVED.
     */
    async archive(request, response, next) {

        try {

            const productId = request.params.id;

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
                    "Cannot archive a deleted product."
                );

            }

            if (existing.status === "ARCHIVED") {

                throw new Errors.BusinessRuleError(
                    "Product is already archived."
                );

            }

            const updated = await Repositories.Update.updateStatus(
                existing._id,
                "ARCHIVED"
            );

            return response.status(200).json({

                success: true,

                message: "Master product archived successfully.",

                data: Mappers.Response.toResponse(updated)

            });

        } catch (error) {

            next(error);

        }

    }

};

Object.freeze(MasterProductArchiveController);

export default MasterProductArchiveController;
