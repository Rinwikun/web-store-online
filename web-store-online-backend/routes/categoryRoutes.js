/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : routes/categoryRoutes.js
 * Description : Category Routes
 * ----------------------------------------------------------------------
 *
 * Endpoints:
 *   GET    /api/admin/categories
 *   GET    /api/admin/categories/:id
 *   POST   /api/admin/categories
 *   PUT    /api/admin/categories/:id
 *   DELETE /api/admin/categories/:id
 * ----------------------------------------------------------------------
 */

import { Router } from "express";
import { getAll, getById, create, update, remove } from "../controllers/categoryController.js";

const router = Router();

router.get("/admin/categories",         getAll);
router.get("/admin/categories/:id",     getById);
router.post("/admin/categories",        create);
router.put("/admin/categories/:id",     update);
router.delete("/admin/categories/:id",  remove);

export default router;
