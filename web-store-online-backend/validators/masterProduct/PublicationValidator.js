/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/PublicationValidator.js
 * Description : Master Product Publication Validator
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 20 - Task 20-05.8
 * ----------------------------------------------------------------------
 */

import ValidationError from "../../errors/ValidationError.js";
import ValidationMessages from "./ValidationMessages.js";

class PublicationValidator {

    /**
     * Validate publication readiness.
     *
     * @param {Object} product
     */
    static validate(product = {}) {

        const {
            isPublished = false,
            thumbnail = "",
            categoryId = null,
            name = "",
            description = "",
            specification = []
        } = product;

        // Draft tidak perlu divalidasi
        if (!isPublished) {
            return;
        }

        // ======================================================
        // Thumbnail
        // ======================================================

        if (
            typeof thumbnail !== "string" ||
            thumbnail.trim().length === 0
        ) {

            throw new ValidationError(
                ValidationMessages.THUMBNAIL_REQUIRED,
                "thumbnail",
                "THUMBNAIL_REQUIRED"
            );

        }

        // ======================================================
        // Category
        // ======================================================

        if (!categoryId) {

            throw new ValidationError(
                ValidationMessages.CATEGORY_REQUIRED,
                "categoryId",
                "CATEGORY_REQUIRED"
            );

        }

        // ======================================================
        // Product Name
        // ======================================================

        if (
            typeof name !== "string" ||
            name.trim().length === 0
        ) {

            throw new ValidationError(
                ValidationMessages.PRODUCT_NAME_REQUIRED,
                "name",
                "PRODUCT_NAME_REQUIRED"
            );

        }

        // ======================================================
        // Description
        // ======================================================

        if (
            typeof description !== "string" ||
            description.trim().length === 0
        ) {

            throw new ValidationError(
                ValidationMessages.DESCRIPTION_REQUIRED,
                "description",
                "DESCRIPTION_REQUIRED"
            );

        }

        // ======================================================
        // Specification
        // ======================================================

        if (!Array.isArray(specification) || specification.length === 0) {

            throw new ValidationError(
                ValidationMessages.PRODUCT_NOT_READY,
                "specification",
                "SPECIFICATION_REQUIRED"
            );

        }

    }

}

export default PublicationValidator;