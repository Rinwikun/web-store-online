/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/customerController.js
 * Description : Customer CRUD Controller
 * ----------------------------------------------------------------------
 *
 * Endpoints:
 *   GET    /api/admin/customers           List all customers (with stats)
 *   GET    /api/admin/customers/:id        Get single customer by customerId
 * ----------------------------------------------------------------------
 */

import Customer from "../models/Customer.js";

// ── helpers ───────────────────────────────────────────────────────────────────

const ok = (res, data, message = "OK", status = 200) =>
    res.status(status).json({ success: true, message, data });

const fail = (res, message, status = 400) =>
    res.status(status).json({ success: false, message });

// ── getAll ────────────────────────────────────────────────────────────────────

export async function getAll(req, res, next) {
    try {
        const { search, status, page = 1, limit = 50 } = req.query;
        const pageNum = Math.max(1, Number(page));
        const pageSize = Math.min(200, Math.max(1, Number(limit)));
        const skip = (pageNum - 1) * pageSize;

        const filter = { deletedAt: null };
        if (status) {
            const upper = status.toUpperCase();
            if (["ACTIVE", "INACTIVE"].includes(upper)) {
                filter.status = upper;
            }
        }
        if (search) {
            filter.$or = [
                { name:  { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
                { customerId: { $regex: search, $options: "i" } },
            ];
        }

        const [customers, total] = await Promise.all([
            Customer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).lean(),
            Customer.countDocuments(filter),
        ]);

        // Stats
        const active = await Customer.countDocuments({ deletedAt: null, status: "ACTIVE" });
        const districts = await Customer.distinct("district", {
            deletedAt: null,
            district: { $ne: "", $ne: null },
        });

        return ok(res, {
            customers,
            stats: {
                total,
                active,
                districts: districts.length,
            },
            pagination: {
                page: pageNum,
                pageSize,
                total,
                totalPages: Math.ceil(total / pageSize) || 1,
            },
        });
    } catch (err) {
        next(err);
    }
}

// ── getById ───────────────────────────────────────────────────────────────────

export async function getById(req, res, next) {
    try {
        const customer = await Customer.findOne({
            customerId: req.params.id.toUpperCase(),
            deletedAt: null,
        }).lean();

        if (!customer) return fail(res, "Pelanggan tidak ditemukan.", 404);

        return ok(res, customer);
    } catch (err) {
        next(err);
    }
}

// ── create (admin create customer) ───────────────────────────────────────────

export async function create(req, res, next) {
    try {
        const { name, email, phone, address, district, password } = req.body;

        if (!name || !String(name).trim()) {
            return fail(res, "Nama pelanggan wajib diisi.");
        }

        const cleanEmail = String(email || "").trim().toLowerCase();
        if (cleanEmail) {
            const existing = await Customer.findOne({ email: cleanEmail, deletedAt: null });
            if (existing) {
                return fail(res, "Email sudah terdaftar untuk pelanggan lain.", 409);
            }
        }

        const customer = new Customer({
            name: String(name).trim(),
            email: cleanEmail,
            phone: String(phone || "").trim(),
            address: String(address || "").trim(),
            district: String(district || "").trim(),
            password: String(password || "123456").trim(),
            status: "ACTIVE",
        });

        await customer.save();
        return ok(res, customer, "Pelanggan berhasil ditambahkan.", 201);
    } catch (err) {
        next(err);
    }
}

// ── getCustomerOrders (riwayat belanja pelanggan) ─────────────────────────────

export async function getCustomerOrders(req, res, next) {
    try {
        const customer = await Customer.findOne({
            customerId: req.params.id.toUpperCase(),
            deletedAt: null,
        }).lean();

        if (!customer) return fail(res, "Pelanggan tidak ditemukan.", 404);

        const Order = (await import("../models/Order.js")).default;
        const queryOr = [];
        if (customer.email) queryOr.push({ customerEmail: customer.email.toLowerCase() });
        if (customer.phone) queryOr.push({ customerPhone: customer.phone });
        if (customer.name) queryOr.push({ customerName: customer.name });

        const filter = {
            deletedAt: null,
            ...(queryOr.length > 0 ? { $or: queryOr } : { customerName: customer.name }),
        };

        const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();

        return ok(res, {
            customer,
            orders,
            totalOrders: orders.length,
            totalSpent: orders
                .filter((o) => o.paymentStatus === "PAID" || o.orderStatus === "COMPLETED")
                .reduce((sum, o) => sum + (o.totalAmount || 0), 0),
        });
    } catch (err) {
        next(err);
    }
}
