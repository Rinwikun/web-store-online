/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : errors/BusinessRuleError.js
 * Description : Business Rule Error Class (422)
 * Architecture: Enterprise Error Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

import ApiError from "./ApiError.js";

class BusinessRuleError extends ApiError {

    /**
     * @param {string} [message]
     */
    constructor(message = "Business rule violation.") {

        super(message, 422, "BUSINESS_RULE_ERROR");

        this.name = "BusinessRuleError";

        Error.captureStackTrace?.(this, BusinessRuleError);

    }

}

export default BusinessRuleError;
