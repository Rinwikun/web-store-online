/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : routes/adminRoutes.js
 * Description : Admin Routes
 * Architecture: Enterprise Route Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

import { Router } from "express";

const router = Router();

import { authAdmin, setupFirstAdmin, logoutAdmin, getAdminProfile, updateAdminProfile, forgotPassword, resetPassword } from '../controllers/adminAuthController.js';
import { seedDummyCatalog } from '../controllers/seedController.js';
import { protect } from '../middlewares/authMiddleware.js';

/**
 * ----------------------------------------------------------------------
 * Admin Routes
 * ----------------------------------------------------------------------
 */

router.post('/login', authAdmin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', logoutAdmin);
router.post('/setup', setupFirstAdmin);
router.post('/seed-dummy-catalog', seedDummyCatalog);
router.route('/profile').get(protect, getAdminProfile).put(protect, updateAdminProfile);

export default router;
