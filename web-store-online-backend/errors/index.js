/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : errors/index.js
 * Description : Error Module Facade
 * Architecture: Enterprise Error Pattern
 * Sprint      : Sprint 22 - Task 22-07.2
 * ----------------------------------------------------------------------
 */

import ApiError from "./ApiError.js";
import AuthenticationError from "./AuthenticationError.js";
import AuthorizationError from "./AuthorizationError.js";
import BusinessRuleError from "./BusinessRuleError.js";
import ConflictError from "./ConflictError.js";
import DatabaseError from "./DatabaseError.js";
import NotFoundError from "./NotFoundError.js";
import ValidationError from "./ValidationError.js";

const Errors = {

    ApiError,

    AuthenticationError,

    AuthorizationError,

    BusinessRuleError,

    ConflictError,

    DatabaseError,

    NotFoundError,

    ValidationError

};

Object.freeze(Errors);

export default Errors;