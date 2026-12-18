/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : middlewares/defender.js
 * Description : API Rate Limiter (Defender)
 * Architecture: Enterprise Middleware Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

import rateLimit from "express-rate-limit";

/**
 * Global API rate limiter.
 *
 * Production keeps a conservative limit. Local development uses a higher
 * allowance because live reload, table refresh, category loading, and health
 * checks legitimately produce several API calls for one screen interaction.
 */
const isProduction = process.env.NODE_ENV === "production";

const globalLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    max: isProduction ? 100 : 1000,

    standardHeaders: true,

    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }

});

export { globalLimiter };
