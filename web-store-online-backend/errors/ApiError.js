/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : errors/ApiError.js
 * Description : Base API Error Class
 * Architecture: Enterprise Error Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

class ApiError extends Error {

    /**
     * @param {string} message
     * @param {number} [statusCode]
     * @param {string} [code]
     */
    constructor(
        message,
        statusCode = 500,
        code = "API_ERROR"
    ) {

        super(message);

        this.name = "ApiError";

        this.statusCode = statusCode;

        this.code = code;

        this.timestamp = new Date().toISOString();

        Error.captureStackTrace?.(this, ApiError);

    }

}

export default ApiError;
