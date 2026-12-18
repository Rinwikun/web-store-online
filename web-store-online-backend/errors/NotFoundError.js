/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : errors/NotFoundError.js
 * Description : Not Found Error Class (404)
 * Architecture: Enterprise Error Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

import ApiError from "./ApiError.js";

class NotFoundError extends ApiError {

    /**
     * @param {string} [message]
     */
    constructor(message = "Resource not found.") {

        super(message, 404, "NOT_FOUND_ERROR");

        this.name = "NotFoundError";

        Error.captureStackTrace?.(this, NotFoundError);

    }

}

export default NotFoundError;
