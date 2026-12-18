/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : errors/DatabaseError.js
 * Description : Database Error Class (500)
 * Architecture: Enterprise Error Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

import ApiError from "./ApiError.js";

class DatabaseError extends ApiError {

    /**
     * @param {string} [message]
     */
    constructor(message = "A database error occurred.") {

        super(message, 500, "DATABASE_ERROR");

        this.name = "DatabaseError";

        Error.captureStackTrace?.(this, DatabaseError);

    }

}

export default DatabaseError;
