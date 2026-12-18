/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : routes/masterProductRoutes.js
 * Description : Master Product Routes
 * Architecture: Enterprise Route Pattern
 * Sprint      : Sprint 22 - Task 22-07.6
 * ----------------------------------------------------------------------
 *
 * Endpoints:
 *   GET    /api/admin/master-products/health   Health & statistics check
 *   GET    /api/admin/master-products/search   Advanced search
 *   POST   /api/admin/master-products          Create new product
 *   GET    /api/admin/master-products          List products (paginated)
 *   GET    /api/admin/master-products/:id      Get single product by productId
 *   PUT    /api/admin/master-products/:id      Full update product
 *   PATCH  /api/admin/master-products/:id/archive  Archive product
 *   PATCH  /api/admin/master-products/:id/restore  Restore (soft delete or archived)
 *   PATCH  /api/admin/master-products/:id/status   Change publication status (Draft/Publish)
 *   DELETE /api/admin/master-products/:id      Soft delete product
 * ----------------------------------------------------------------------
 */

import { Router } from "express";
import MasterProductControllers from "../controllers/masterProduct/index.js";
import { uploadProductMedia, attachUploadedFiles } from "../middlewares/upload.js";

const router = Router();
const upload = [uploadProductMedia, attachUploadedFiles];
// ----------------------------------------------------------------------
// Static/Special routes (MUST be declared before /:id param route)
// ----------------------------------------------------------------------

router.get(
    "/admin/master-products/health",
    MasterProductControllers.Search.health
);

router.get(
    "/admin/master-products/search",
    MasterProductControllers.Search.search
);

// ----------------------------------------------------------------------
// Create
// ----------------------------------------------------------------------

router.post(
    "/admin/master-products",
    ...upload,
    MasterProductControllers.Create.create
);

// ----------------------------------------------------------------------
// Read (List)
// ----------------------------------------------------------------------

router.get(
    "/admin/master-products",
    MasterProductControllers.Read.findAll
);

// ----------------------------------------------------------------------
// Read (Single)
// ----------------------------------------------------------------------

router.get(
    "/admin/master-products/:id",
    MasterProductControllers.Read.findByProductId
);

// ----------------------------------------------------------------------
// Update (Full)
// ----------------------------------------------------------------------

router.put(
    "/admin/master-products/:id",
    ...upload,
    MasterProductControllers.Update.update
);

// ----------------------------------------------------------------------
// Archive
// ----------------------------------------------------------------------

router.patch(
    "/admin/master-products/:id/archive",
    MasterProductControllers.Archive.archive
);

// ----------------------------------------------------------------------
// Restore
// ----------------------------------------------------------------------

router.patch(
    "/admin/master-products/:id/restore",
    MasterProductControllers.Restore.restore
);

// ----------------------------------------------------------------------
// Change publication status (Draft / Publish)
// ----------------------------------------------------------------------

router.patch(
    "/admin/master-products/:id/status",
    MasterProductControllers.Status.changeStatus
);

// ----------------------------------------------------------------------
// Delete (Soft)
// ----------------------------------------------------------------------

router.delete(
    "/admin/master-products/:id",
    MasterProductControllers.Delete.delete
);

export default router;