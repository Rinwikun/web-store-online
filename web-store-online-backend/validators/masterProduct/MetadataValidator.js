/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/MetadataValidator.js
 * Description : Master Product Metadata Validator
 * Architecture: Enterprise Validator Pattern
 * Sprint      : Sprint 22 - Task 22-07.2
 * ----------------------------------------------------------------------
 */

import ValidationError from "../../errors/ValidationError.js";

class MetadataValidator {

    /**
     * Validate master product metadata.
     *
     * @param {Object} product
     */
    static validate(product = {}) {
        const { metadata } = product;

        if (metadata !== undefined && metadata !== null && typeof metadata !== "object") {
            throw new ValidationError(
                "Metadata must be a valid object.",
                "metadata",
                "METADATA_INVALID"
            );
        }
    }

}

export default MetadataValidator;
