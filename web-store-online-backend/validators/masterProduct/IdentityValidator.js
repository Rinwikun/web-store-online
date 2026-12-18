/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/IdentityValidator.js
 * Description : Master Product Identity Validator
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 20 - Task 20-05.3
 * ----------------------------------------------------------------------
 */

import ValidationError from "../../errors/ValidationError.js";
import ValidationMessages from "./ValidationMessages.js";

class IdentityValidator {

    /**
     * Validate master product identity.
     *
     * @param {Object} product
     */
    static validate(product = {}) {

        const {
            name,
            productId,
            sku,
            slug,
            categoryId
        } = product;

        // ======================================================
        // Product Name
        // ======================================================

        if (!name || typeof name !== "string") {

            throw new ValidationError(
                ValidationMessages.PRODUCT_NAME_REQUIRED,
                "name",
                "PRODUCT_NAME_REQUIRED"
            );

        }

        if (name.trim().length > 200) {

            throw new ValidationError(
                ValidationMessages.PRODUCT_NAME_MAX_LENGTH,
                "name",
                "PRODUCT_NAME_MAX_LENGTH"
            );

        }

        // ======================================================
        // Product ID
        // ======================================================

        if (!productId || typeof productId !== "string") {

            throw new ValidationError(
                ValidationMessages.PRODUCT_ID_REQUIRED,
                "productId",
                "PRODUCT_ID_REQUIRED"
            );

        }

        // ======================================================
        // SKU
        // ======================================================

        if (!sku || typeof sku !== "string") {

            throw new ValidationError(
                ValidationMessages.SKU_REQUIRED,
                "sku",
                "SKU_REQUIRED"
            );

        }

        // ======================================================
        // Slug
        // ======================================================

        if (!slug || typeof slug !== "string") {

            throw new ValidationError(
                ValidationMessages.SLUG_REQUIRED,
                "slug",
                "SLUG_REQUIRED"
            );

        }

        // ======================================================
        // Category
        // ======================================================

        const category = categoryId || product.category || product.categoryCode;

        // Category bersifat opsional untuk fleksibilitas
        // Dapat diisi nanti melalui update
        // if (!category) {
        //
        //     throw new ValidationError(
        //         ValidationMessages.CATEGORY_REQUIRED,
        //         "categoryId",
        //         "CATEGORY_REQUIRED"
        //     );
        //
        // }

    }

}

export default IdentityValidator;