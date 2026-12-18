/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : errors/ConflictError.js
 * Description : Conflict Error Class (409)
 * Architecture: Enterprise Error Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

import ApiError from "./ApiError.js";

class ConflictError extends ApiError {

    /**
     * @param {string} [message]
     */
    constructor(message = "Resource already exists.") {

        super(message, 409, "CONFLICT_ERROR");

        this.name = "ConflictError";

        Error.captureStackTrace?.(this, ConflictError);

    }

}

export default ConflictError;
