/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/SearchValidator.js
 * Description : Master Product Search Validator
 * Architecture: Enterprise Validator Pattern
 * Sprint      : Sprint 22 - Task 22-07.2
 * ----------------------------------------------------------------------
 */

import ValidationError from "../../errors/ValidationError.js";

class SearchValidator {

    /**
     * Validate master product search parameters/configuration.
     *
     * @param {Object} product
     */
    static validate(product = {}) {
        const { search } = product;

        if (search !== undefined && search !== null && typeof search !== "object") {
            throw new ValidationError(
                "Search configuration must be a valid object.",
                "search",
                "SEARCH_INVALID"
            );
        }
    }

}

export default SearchValidator;
