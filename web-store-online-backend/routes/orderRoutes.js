/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : routes/orderRoutes.js
 * Description : Order Routes
 * ----------------------------------------------------------------------
 *
 * Endpoints:
 *   GET    /api/admin/orders             List all orders (with stats)
 *   GET    /api/admin/orders/:id         Get single order by orderId
 *   POST   /api/admin/orders             Create new order (checkout publik)
 *   PUT    /api/admin/orders/:id/status  Update order/payment status
 *   PUT    /api/admin/orders/:id/proof   Upload bukti transfer (multipart)
 * ----------------------------------------------------------------------
 */

import { Router } from "express";
import { getAll, getById, create, updateStatus, uploadProof, confirmReceived } from "../controllers/orderController.js";
import { uploadTransferProof, storeTransferProof } from "../middlewares/upload.js";

const router = Router();

router.get("/admin/orders", getAll);
router.post("/admin/orders", create);
router.get("/admin/orders/:id", getById);
router.put("/admin/orders/:id/status", updateStatus);
router.put("/admin/orders/:id/proof", uploadTransferProof, storeTransferProof, uploadProof);
router.put("/admin/orders/:id/confirm-received", confirmReceived);

export default router;
