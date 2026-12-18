/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/masterProduct/MasterProductStatusController.js
 * Description : Master Product Status Controller (Draft / Publish)
 * Architecture: Enterprise Controller Pattern
 * Sprint      : Sprint 24 - Publication visibility control
 * ----------------------------------------------------------------------
 */

import Repositories from "../../repositories/masterProduct/index.js";
import Errors from "../../errors/index.js";
import Mappers from "../../mappers/masterProduct/index.js";
import ProductStatus from "../../constants/product/ProductStatus.js";

const ALLOWED = Object.values(ProductStatus);

const MasterProductStatusController = {

    /**
     * PATCH /api/admin/master-products/:id/status
     * Change publication status of a master product.
     * Body: { status: "DRAFT" | "READY" | "PUBLISHED" | "ARCHIVED" }
     *
     * Only PUBLISHED products are visible on public storefront pages.
     */
    async changeStatus(request, response, next) {

        try {

            const productId = request.params.id;
            const status = String(request.body?.status || "").toUpperCase();

            if (!productId || !productId.trim()) {

                throw new Errors.ValidationError(
                    "Product ID is required.",
                    "productId",
                    "PRODUCT_ID_REQUIRED"
                );

            }

            if (!ALLOWED.includes(status)) {

                throw new Errors.ValidationError(
                    `Invalid product status '${status}'. Allowed: ${ALLOWED.join(", ")}.`,
                    "status",
                    "INVALID_PRODUCT_STATUS"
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
                    "Cannot change status of a deleted product."
                );

            }

            // Only PUBLISHED products are exposed to the public storefront.
            const isPublished = status === ProductStatus.PUBLISHED;

            const updated = await Repositories.Update.updateById(
                existing._id,
                { status, isPublished }
            );

            return response.status(200).json({

                success: true,

                message: `Master product status changed to ${status}.`,

                data: Mappers.Response.toResponse(updated)

            });

        } catch (error) {

            next(error);

        }

    }

};

Object.freeze(MasterProductStatusController);

export default MasterProductStatusController;
