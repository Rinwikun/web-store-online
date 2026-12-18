/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : routes/adminSettingsRoutes.js
 * Description : Admin Settings Routes
 * Architecture: Enterprise Route Pattern
 * ----------------------------------------------------------------------
 */

import { Router } from "express";

const router = Router();

import {
    getSecretKey,
    updateSecretKey,
    getEncodingFormula,
    updateEncodingFormula,
    getLanguage,
    updateLanguage
} from '../controllers/adminSettingsController.js';
import { protect } from '../middlewares/authMiddleware.js';

/**
 * ----------------------------------------------------------------------
 * Admin Settings Routes
 * ----------------------------------------------------------------------
 */

// SecretKey settings
router.route('/secretkey')
    .get(protect, getSecretKey)
    .post(protect, updateSecretKey);

// Encoding Formula settings
router.route('/encoding-formula')
    .get(protect, getEncodingFormula)
    .post(protect, updateEncodingFormula);

// Language settings
router.route('/language')
    .get(protect, getLanguage)
    .post(protect, updateLanguage);

export default router;