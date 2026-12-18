/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : errors/AuthenticationError.js
 * Description : Authentication Error Class (401)
 * Architecture: Enterprise Error Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

import ApiError from "./ApiError.js";

class AuthenticationError extends ApiError {

    /**
     * @param {string} [message]
     */
    constructor(message = "Authentication required.") {

        super(message, 401, "AUTHENTICATION_ERROR");

        this.name = "AuthenticationError";

        Error.captureStackTrace?.(this, AuthenticationError);

    }

}

export default AuthenticationError;
