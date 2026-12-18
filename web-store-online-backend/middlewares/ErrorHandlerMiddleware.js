/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : middlewares/ErrorHandlerMiddleware.js
 * Description : Global Error Handler Middleware
 * Architecture: Enterprise Middleware Pattern
 * Sprint      : Sprint 22 - Task 22-09.2
 * ----------------------------------------------------------------------
 */

import ApiError from "../errors/ApiError.js";

/**
 * Global Error Handler Middleware for Express.
 *
 * @param {Error} error
 * @param {import("express").Request} request
 * @param {import("express").Response} response
 * @param {import("express").NextFunction} next
 */
const ErrorHandlerMiddleware = (error, request, response, next) => {
    console.error("[Error Dump]:", error);

    // 1. Handling Custom ApiError instances (and subclasses)
    if (error instanceof ApiError) {
        return response.status(error.statusCode).json({
            success: false,
            code: error.code || "API_ERROR",
            message: error.message,
            ...(error.field && { field: error.field }),
            timestamp: error.timestamp || new Date().toISOString()
        });
    }

    // 2. Handling Multer file upload errors
    if (error.code === "LIMIT_FILE_SIZE") {
        return response.status(400).json({
            success: false,
            code: "FILE_SIZE_LIMIT_EXCEEDED",
            message: "Ukuran file melebihi batas. Maksimal 100MB per file.",
            timestamp: new Date().toISOString()
        });
    }

    if (error.message && error.message.includes("Format file tidak didukung")) {
        return response.status(400).json({
            success: false,
            code: "UNSUPPORTED_FILE_FORMAT",
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }

    // 3. Handling Mongoose CastError (invalid ObjectId)
    if (error.name === "CastError") {
        return response.status(400).json({
            success: false,
            code: "INVALID_ID_FORMAT",
            message: `Invalid format for field '${error.path}'.`,
            timestamp: new Date().toISOString()
        });
    }

    // 4. Handling Mongoose Duplicate Key Error (11000)
    if (error.code === 11000) {
        const duplicateField = Object.keys(error.keyValue || {})[0] || "field";
        return response.status(409).json({
            success: false,
            code: "DUPLICATE_KEY_ERROR",
            message: `Data with duplicate ${duplicateField} already exists.`,
            timestamp: new Date().toISOString()
        });
    }

    // 5. Fallback for unhandled internal server errors
    const statusCode = error.status || error.statusCode || 500;
    const responseMessage = statusCode === 500
        ? "Terjadi kesalahan internal pada server."
        : error.message;

    return response.status(statusCode).json({
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: responseMessage,
        timestamp: new Date().toISOString()
    });
};

export default ErrorHandlerMiddleware;
