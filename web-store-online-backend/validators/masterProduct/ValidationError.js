/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/ValidationError.js
 * Description : Custom Validation Error
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 20 - Task 20-05.1
 * ----------------------------------------------------------------------
 */

class ValidationError extends Error {

    /**
     * @param {string} message
     * @param {string} [field]
     * @param {string} [code]
     * @param {number} [statusCode]
     */
    constructor(
        message,
        field = null,
        code = "VALIDATION_ERROR",
        statusCode = 400
    ) {

        super(message);

        this.name = "ValidationError";

        this.field = field;

        this.code = code;

        this.statusCode = statusCode;

        this.timestamp = new Date().toISOString();

        Error.captureStackTrace?.(this, ValidationError);

    }

}

export default ValidationError;