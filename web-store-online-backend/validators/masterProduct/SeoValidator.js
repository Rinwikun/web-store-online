/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/SeoValidator.js
 * Description : Master Product SEO Validator
 * Architecture: Enterprise Validator Pattern
 * Sprint      : Sprint 22 - Task 22-07.2
 * ----------------------------------------------------------------------
 */

import ValidationError from "../../errors/ValidationError.js";

class SeoValidator {

    /**
     * Validate master product SEO information.
     *
     * @param {Object} product
     */
    static validate(product = {}) {
        const { seo } = product;

        if (seo !== undefined && seo !== null && typeof seo !== "object") {
            throw new ValidationError(
                "SEO configuration must be a valid object.",
                "seo",
                "SEO_INVALID"
            );
        }
    }

}

export default SeoValidator;
