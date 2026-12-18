/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/customerAuthController.js
 * Description : Public customer register & login (storefront)
 * ----------------------------------------------------------------------
 *
 * Endpoints:
 *   POST   /api/auth/register      Register a new customer (public)
 *   POST   /api/auth/login         Login an existing customer (public)
 * ----------------------------------------------------------------------
 */

import Customer from "../models/Customer.js";
import generateToken from "../utils/generateToken.js";

// ── helpers ───────────────────────────────────────────────────────────────────

const ok = (res, data, message = "OK", status = 200) =>
    res.status(status).json({ success: true, message, data });

const fail = (res, message, status = 400) =>
    res.status(status).json({ success: false, message });

const toPublicCustomer = (customer) => ({
    customerId: customer.customerId,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    address: customer.address,
    district: customer.district,
    status: customer.status,
    createdAt: customer.createdAt,
});

// ── register ──────────────────────────────────────────────────────────────────

export async function register(req, res, next) {
    try {
        const name = String(req.body.name || "").trim();
        const phone = String(req.body.phone || "").trim();
        const address = String(req.body.address || "").trim();
        const district = String(req.body.district || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");

        if (!name) return fail(res, "Nama lengkap wajib diisi.");
        if (!phone) return fail(res, "Nomor WhatsApp wajib diisi.");
        if (!email) return fail(res, "Email wajib diisi.");
        if (!password || password.length < 6) {
            return fail(res, "Password minimal 6 karakter.");
        }

        // Prevent duplicate account by email.
        const existing = await Customer.findOne({ email, deletedAt: null });
        if (existing) {
            return fail(res, "Email sudah terdaftar. Silakan login.", 409);
        }

        const customer = await Customer.create({
            name,
            phone,
            address,
            district,
            email,
            password,
            status: "ACTIVE",
        });

        const token = generateToken(customer._id);

        return ok(
            res,
            { customer: toPublicCustomer(customer), token },
            "Pendaftaran berhasil. Silakan login.",
            201
        );
    } catch (err) {
        next(err);
    }
}

// ── login ─────────────────────────────────────────────────────────────────────

export async function login(req, res, next) {
    try {
        const identifier = String(req.body.identifier || "").trim();
        const password = String(req.body.password || "");

        if (!identifier || !password) {
            return fail(res, "Email/nomor HP dan password wajib diisi.");
        }

        const normalized = identifier.toLowerCase();

        const customer = await Customer.findOne({
            deletedAt: null,
            $or: [
                { email: normalized },
                { phone: identifier },
                { phone: identifier.replace(/^0/, "62") },
                { phone: identifier.replace(/^\+?62/, "0") },
            ],
        }).select("+password");

        if (!customer || !(await customer.matchPassword(password))) {
            return fail(res, "Email/nomor HP atau password salah.", 401);
        }

        if (customer.status === "INACTIVE") {
            return fail(res, "Akun sedang tidak aktif.", 403);
        }

        const token = generateToken(customer._id);

        return ok(
            res,
            { customer: toPublicCustomer(customer), token },
            "Login berhasil."
        );
    } catch (err) {
        next(err);
    }
}
