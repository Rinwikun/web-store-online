/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/masterProduct/MasterProductRestoreController.js
 * Description : Master Product Restore Controller
 * Architecture: Enterprise Controller Pattern
 * Sprint      : Sprint 22 - Task 22-07.8
 * ----------------------------------------------------------------------
 */

import Repositories from "../../repositories/masterProduct/index.js";
import Errors from "../../errors/index.js";
import Mappers from "../../mappers/masterProduct/index.js";

const MasterProductRestoreController = {

    /**
     * PATCH /api/admin/master-products/:id/restore
     * Restore a soft-deleted or archived master product by Business ID (productId).
     */
    async restore(request, response, next) {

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

            const isDeleted = existing.status === "DELETED" || existing.deletedAt;
            const isArchived = existing.status === "ARCHIVED";

            if (!isDeleted && !isArchived) {

                throw new Errors.BusinessRuleError(
                    "Product is not deleted or archived — nothing to restore."
                );

            }

            let restored;
            if (isDeleted) {
                restored = await Repositories.Delete.restore(existing._id);
            } else {
                restored = await Repositories.Update.updateStatus(
                    existing._id,
                    "DRAFT"
                );
            }

            return response.status(200).json({

                success: true,

                message: "Master product restored successfully.",

                data: Mappers.Response.toResponse(restored)

            });

        } catch (error) {

            next(error);

        }

    }

};

Object.freeze(MasterProductRestoreController);

export default MasterProductRestoreController;
