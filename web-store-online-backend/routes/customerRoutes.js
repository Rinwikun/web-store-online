/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : routes/customerRoutes.js
 * Description : Customer Routes
 * ----------------------------------------------------------------------
 *
 * Endpoints:
 *   POST   /api/auth/register          Register a new customer (public)
 *   POST   /api/auth/login             Login an existing customer (public)
 *   GET    /api/admin/customers           List all customers (with stats)
 *   GET    /api/admin/customers/:id        Get single customer by customerId
 * ----------------------------------------------------------------------
 */

import { Router } from "express";
import { getAll, getById, create, getCustomerOrders } from "../controllers/customerController.js";
import { register, login } from "../controllers/customerAuthController.js";

const router = Router();

// ── Public customer authentication ───────────────────────────────────────────
router.post("/auth/register", register);
router.post("/auth/login", login);

// ── Admin customer management ────────────────────────────────────────────────
router.get("/admin/customers", getAll);
router.post("/admin/customers", create);
router.get("/admin/customers/:id", getById);
router.get("/admin/customers/:id/orders", getCustomerOrders);

export default router;
