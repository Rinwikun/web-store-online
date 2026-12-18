/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/orderController.js
 * Description : Order CRUD Controller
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

import Order from "../models/Order.js";
import MasterProduct from "../models/MasterProduct.js";
import { getOrderProofUrl } from "../database/storage.js";

// ── helpers ───────────────────────────────────────────────────────────────────

const ok = (res, data, message = "OK", status = 200) =>
    res.status(status).json({ success: true, message, data });

const fail = (res, message, status = 400) =>
    res.status(status).json({ success: false, message });

// ── getAll ────────────────────────────────────────────────────────────────────

export async function getAll(req, res, next) {
    try {
        const { status, search, page = 1, limit = 50 } = req.query;
        const pageNum = Math.max(1, Number(page));
        const pageSize = Math.min(200, Math.max(1, Number(limit)));
        const skip = (pageNum - 1) * pageSize;

        const filter = { deletedAt: null };
        if (status) {
            const upper = status.toUpperCase();
            if (["PENDING", "CHECKING", "PROCESSING", "SHIPPING", "COMPLETED", "CANCELLED"].includes(upper)) {
                filter.orderStatus = upper;
            }
        }
        if (search) {
            filter.$or = [
                { orderId:   { $regex: search, $options: "i" } },
                { customerName: { $regex: search, $options: "i" } },
            ];
        }

        const [storedOrders, total] = await Promise.all([
            Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).lean(),
            Order.countDocuments(filter),
        ]);
        const orders = await Promise.all(storedOrders.map(async (order) => ({
            ...order,
            transferProof: order.transferProof ? await getOrderProofUrl(order.transferProof) : null,
        })));

        // Stats
        const statuses = ["PENDING", "CHECKING", "PROCESSING", "SHIPPING", "COMPLETED", "CANCELLED"];
        const statusCounts = await Promise.all(statuses.map((orderStatus) =>
            Order.countDocuments({ deletedAt: null, orderStatus })
        ));
        const statMap = Object.fromEntries(statuses.map((orderStatus, index) => [orderStatus, statusCounts[index]]));

        return ok(res, {
            orders,
            stats: {
                total: total,
                pending: (statMap.PENDING ?? 0) + (statMap.CHECKING ?? 0),
                processing: (statMap.PROCESSING ?? 0) + (statMap.SHIPPING ?? 0),
                completed: statMap.COMPLETED ?? 0,
                cancelled: statMap.CANCELLED ?? 0,
                checking: statMap.CHECKING ?? 0,
                shipping: statMap.SHIPPING ?? 0,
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
        const order = await Order.findOne({
            orderId: req.params.id.toUpperCase(),
            deletedAt: null,
        }).lean();

        if (!order) return fail(res, "Pesanan tidak ditemukan.", 404);

        return ok(res, {
            ...order,
            transferProof: order.transferProof ? await getOrderProofUrl(order.transferProof) : null,
        });
    } catch (err) {
        next(err);
    }
}


// ── create (checkout dari halaman publik) ─────────────────────────────────────

export async function create(req, res, next) {
    try {
        const {
            customerName,
            customerEmail,
            customerPhone,
            shippingAddress,
            district,
            items,
            totalAmount,
            notes,
        } = req.body;

        if (!customerName || !String(customerName).trim()) {
            return fail(res, "Nama pelanggan wajib diisi.");
        }
        if (!Array.isArray(items) || items.length === 0) {
            return fail(res, "Keranjang belanja masih kosong.");
        }

        let cleanItems;
        try {
            cleanItems = items.map((item) => {
                const name = String(item?.name || "").trim();
                const price = Number(item?.price);
                const quantity = Math.max(1, Math.floor(Number(item?.quantity) || 1));
                if (!name || Number.isNaN(price) || price < 0) {
                    throw new Error("invalid");
                }
                return {
                    productId: String(item?.productId || ""),
                    name,
                    price,
                    quantity,
                    subtotal: price * quantity,
                };
            });
        } catch (e) {
            return fail(res, "Item pesanan tidak valid.");
        }

        const computedTotal = cleanItems.reduce((sum, i) => sum + i.subtotal, 0);
        const total = Number(totalAmount);

        const order = new Order({
            customerName: String(customerName).trim(),
            customerEmail: String(customerEmail || "").trim(),
            customerPhone: String(customerPhone || "").trim(),
            shippingAddress: String(shippingAddress || "").trim(),
            district: String(district || "").trim(),
            items: cleanItems,
            // totalAmount boleh termasuk ongkir/pajak dari frontend
            totalAmount: Number.isNaN(total) || total <= 0 ? computedTotal : total,
            notes: String(notes || "").trim(),
        });

        await order.save();
        return ok(res, order, "Pesanan berhasil dibuat.", 201);
    } catch (err) {
        next(err);
    }
}

// ── uploadProof (bukti transfer dari halaman payment) ─────────────────────────

export async function uploadProof(req, res, next) {
    try {
        const order = await Order.findOne({
            orderId: req.params.id.toUpperCase(),
            deletedAt: null,
        });

        if (!order) return fail(res, "Pesanan tidak ditemukan.", 404);
        if (!req.file) return fail(res, "File bukti transfer wajib diunggah.");

        if (["COMPLETED", "CANCELLED"].includes(order.orderStatus)) {
            return fail(res, "Pesanan ini sudah final dan tidak dapat diunggah ulang.");
        }
        order.transferProof = req.file.path.replace(/\\/g, "/");
        if (order.orderStatus === "PENDING") {
            order.orderStatus = "CHECKING";
            order.paymentStatus = "PROCESSING";
        }
        await order.save();

        const responseOrder = order.toObject();
        responseOrder.transferProof = await getOrderProofUrl(order.transferProof);
        return ok(res, responseOrder, "Bukti transfer berhasil diunggah.");
    } catch (err) {
        next(err);
    }
}

// ── updateStatus ────────────────────────────────────────────────────────────────────

export async function updateStatus(req, res, next) {
    try {
        const order = await Order.findOne({
            orderId: req.params.id.toUpperCase(),
            deletedAt: null,
        });

        if (!order) return fail(res, "Pesanan tidak ditemukan.", 404);

        if (["COMPLETED", "CANCELLED"].includes(order.orderStatus)) {
            return fail(res, "Status pesanan sudah final dan tidak dapat diubah.");
        }

        const { orderStatus, paymentStatus, notes, cancelReason } = req.body;

        if (orderStatus !== undefined) {
            const valid = ["PENDING", "CHECKING", "PROCESSING", "SHIPPING", "COMPLETED", "CANCELLED"];
            if (!valid.includes(orderStatus)) {
                return fail(res, "Status pesanan tidak valid.");
            }
            if (orderStatus !== "PENDING" && !order.transferProof) {
                return fail(res, "Admin belum bisa mengubah pesanan sebelum pelanggan mengunggah bukti pembayaran.");
            }
            
            // Deduct stock when order is completed
            if (orderStatus === "COMPLETED" && order.orderStatus !== "COMPLETED") {
                for (const item of order.items) {
                    if (item.productId) {
                        await MasterProduct.updateOne(
                            { productId: item.productId },
                            { $inc: { stock: -item.quantity } }
                        );
                    }
                }
            }
            
            // Restore stock when order is cancelled (if it was previously COMPLETED)
            if (orderStatus === "CANCELLED" && order.orderStatus === "COMPLETED") {
                for (const item of order.items) {
                    if (item.productId) {
                        await MasterProduct.updateOne(
                            { productId: item.productId },
                            { $inc: { stock: item.quantity } }
                        );
                    }
                }
            }
            
            order.orderStatus = orderStatus;
            if (orderStatus === "CHECKING") {
                order.paymentStatus = "PROCESSING";
            }
            if (orderStatus === "PROCESSING" || orderStatus === "SHIPPING" || orderStatus === "COMPLETED") {
                order.paymentStatus = "PAID";
            }
            if (orderStatus === "CANCELLED") {
                order.paymentStatus = "FAILED";
            }
        }

        if (paymentStatus !== undefined) {
            const valid = ["PENDING", "PROCESSING", "PAID", "FAILED"];
            if (!valid.includes(paymentStatus)) {
                return fail(res, "Status pembayaran tidak valid.");
            }
            order.paymentStatus = paymentStatus;
        }

        if (notes !== undefined) {
            order.notes = String(notes).trim();
        }
        if (cancelReason !== undefined) {
            order.cancelReason = String(cancelReason).trim();
            if (!order.notes) order.notes = "Ditolak oleh admin: " + order.cancelReason;
        }

        await order.save();
        return ok(res, order, "Status pesanan berhasil diperbarui.");
    } catch (err) {
        next(err);
    }
}

// ── confirmReceived (pelanggan menandai paket sudah diterima) ─────────────────

export async function confirmReceived(req, res, next) {
    try {
        const order = await Order.findOne({
            orderId: req.params.id.toUpperCase(),
            deletedAt: null,
        });

        if (!order) return fail(res, "Pesanan tidak ditemukan.", 404);
        if (order.orderStatus !== "SHIPPING") {
            return fail(res, "Pesanan hanya bisa diselesaikan saat status Pengiriman.");
        }

        const email = String(req.body.customerEmail || "").trim().toLowerCase();
        if (order.customerEmail && email && email !== String(order.customerEmail).toLowerCase()) {
            return fail(res, "Anda tidak berwenang menyelesaikan pesanan ini.", 403);
        }

        // Deduct stock when order is completed by customer
        for (const item of order.items) {
            if (item.productId) {
                await MasterProduct.updateOne(
                    { productId: item.productId },
                    { $inc: { stock: -item.quantity } }
                );
            }
        }

        order.orderStatus = "COMPLETED";
        order.paymentStatus = "PAID";
        await order.save();
        return ok(res, order, "Pesanan ditandai selesai. Terima kasih.");
    } catch (err) {
        next(err);
    }
}
