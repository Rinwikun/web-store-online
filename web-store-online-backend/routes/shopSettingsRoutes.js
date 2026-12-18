/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : routes/shopSettingsRoutes.js
 * Description : Shop Settings Routes
 * ----------------------------------------------------------------------
 *
 * Endpoints:
 *   GET    /api/admin/shop-settings     Get shop settings (public — dipakai storefront utk nama toko)
 *   PUT    /api/admin/shop-settings     Update shop settings (khusus admin login)
 * ----------------------------------------------------------------------
 */

import { Router } from "express";
import { get, update } from "../controllers/shopSettingsController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/admin/shop-settings", get);
router.put("/admin/shop-settings", protect, update);

export default router;
