/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : errors/ValidationError.js
 * Description : Validation Error Class
 * Architecture: Enterprise Error Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

import ApiError from "./ApiError.js";

class ValidationError extends ApiError {

    /**
     * @param {string} message
     * @param {string} [field]
     * @param {string} [code]
     */
    constructor(
        message,
        field = null,
        code = "VALIDATION_ERROR"
    ) {

        super(message, 400, code);

        this.name = "ValidationError";

        this.field = field;

        Error.captureStackTrace?.(this, ValidationError);

    }

}

export default ValidationError;
