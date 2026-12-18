/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/DescriptionValidator.js
 * Description : Master Product Description Validator
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 20 - Task 20-05.6
 * ----------------------------------------------------------------------
 */

import ValidationError from "../../errors/ValidationError.js";
import ValidationMessages from "./ValidationMessages.js";

class DescriptionValidator {

    /**
     * Validate master product description.
     *
     * @param {Object} product
     */
    static validate(product = {}) {

        const {
            name = "",
            shortDescription = "",
            description = ""
        } = product;

        // ======================================================
        // Product Name
        // ======================================================

        if (typeof name !== "string" || name.trim().length === 0) {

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
        // Short Description
        // ======================================================

        if (
            shortDescription &&
            typeof shortDescription !== "string"
        ) {

            throw new ValidationError(
                ValidationMessages.SHORT_DESCRIPTION_MAX_LENGTH,
                "shortDescription",
                "SHORT_DESCRIPTION_INVALID"
            );

        }

        if (shortDescription.trim().length > 500) {

            throw new ValidationError(
                ValidationMessages.SHORT_DESCRIPTION_MAX_LENGTH,
                "shortDescription",
                "SHORT_DESCRIPTION_MAX_LENGTH"
            );

        }

        // ======================================================
        // Description
        // ======================================================

        if (
            description &&
            typeof description !== "string"
        ) {

            throw new ValidationError(
                ValidationMessages.DESCRIPTION_REQUIRED,
                "description",
                "DESCRIPTION_INVALID"
            );

        }

    }

}

export default DescriptionValidator;