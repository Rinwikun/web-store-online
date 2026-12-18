/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : errors/AuthorizationError.js
 * Description : Authorization Error Class (403)
 * Architecture: Enterprise Error Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

import ApiError from "./ApiError.js";

class AuthorizationError extends ApiError {

    /**
     * @param {string} [message]
     */
    constructor(message = "Access denied.") {

        super(message, 403, "AUTHORIZATION_ERROR");

        this.name = "AuthorizationError";

        Error.captureStackTrace?.(this, AuthorizationError);

    }

}

export default AuthorizationError;
