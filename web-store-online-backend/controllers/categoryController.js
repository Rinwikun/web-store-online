/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/categoryController.js
 * Description : Category CRUD Controller
 * ----------------------------------------------------------------------
 *
 * Endpoints:
 *   GET    /api/admin/categories          List all (non-deleted)
 *   GET    /api/admin/categories/:id      Get single by categoryId
 *   POST   /api/admin/categories          Create
 *   PUT    /api/admin/categories/:id      Update
 *   DELETE /api/admin/categories/:id      Soft delete
 * ----------------------------------------------------------------------
 */

import Category from "../models/Category.js";
import MasterProduct from "../models/MasterProduct.js";

// ── helpers ───────────────────────────────────────────────────────────────────

const ok = (res, data, message = "OK", status = 200) =>
    res.status(status).json({ success: true, message, data });

const fail = (res, message, status = 400) =>
    res.status(status).json({ success: false, message });

// ── sanitizers ────────────────────────────────────────────────────────────────

/**
 * Bersihkan payload filterSchema dari admin: buang entri tanpa key/label,
 * rapikan whitespace, buang opsi kosong/duplikat.
 */
function sanitizeFilterSchema(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
        .map((entry) => ({
            key: String(entry?.key || "").trim(),
            label: String(entry?.label || "").trim(),
            options: Array.isArray(entry?.options)
                ? [...new Set(entry.options.map((o) => String(o || "").trim()).filter(Boolean))]
                : [],
        }))
        .filter((entry) => entry.key && entry.label);
}

/** Bersihkan payload promoBanner dari admin. */
function sanitizePromoBanner(raw) {
    return {
        title: String(raw?.title || "").trim(),
        headline: String(raw?.headline || "").trim(),
        buttonLabel: String(raw?.buttonLabel || "").trim(),
        buttonLink: String(raw?.buttonLink || "").trim(),
        enabled: Boolean(raw?.enabled),
    };
}

// ── getAll ────────────────────────────────────────────────────────────────────

export async function getAll(req, res, next) {
    try {
        const categories = await Category.findActive();

        // Attach live product counts from MasterProduct collection.
        // Products may store the category reference in either `categoryId` or `category` field
        // depending on which form field was used when saving.
        const ids = categories.map((c) => c.categoryId);
        const counts = await MasterProduct.aggregate([
            {
                $match: {
                    deletedAt: null,
                    $or: [
                        { categoryId: { $in: ids } },
                        { category:   { $in: ids } },
                    ],
                },
            },
            {
                $group: {
                    _id: {
                        $cond: [
                            { $in: ["$categoryId", ids] },
                            "$categoryId",
                            "$category",
                        ],
                    },
                    count: { $sum: 1 },
                },
            },
        ]);
        const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));

        const result = categories.map((cat) => ({
            ...cat.toObject(),
            productCount: countMap[cat.categoryId] ?? 0,
        }));

        return ok(res, result, "Categories fetched.");
    } catch (err) {
        next(err);
    }
}

// ── getById ───────────────────────────────────────────────────────────────────

export async function getById(req, res, next) {
    try {
        const category = await Category.findOne({
            categoryId: req.params.id.toUpperCase(),
            deletedAt: null,
        });
        if (!category) return fail(res, "Category not found.", 404);
        return ok(res, category);
    } catch (err) {
        next(err);
    }
}

// ── create ────────────────────────────────────────────────────────────────────

export async function create(req, res, next) {
    try {
        const {
            name,
            description = "",
            icon = "category",
            status = "ACTIVE",
            filterSchema = [],
            promoBanner,
        } = req.body;

        if (!name?.trim()) return fail(res, "Nama kategori wajib diisi.");

        const exists = await Category.findOne({
            name: { $regex: `^${name.trim()}$`, $options: "i" },
            deletedAt: null,
        });
        if (exists) return fail(res, "Nama kategori sudah ada.", 409);

        const cleanFilterSchema = sanitizeFilterSchema(filterSchema);

        const category = await Category.create({
            name: name.trim(),
            description,
            icon,
            status,
            filterSchema: cleanFilterSchema,
            ...(promoBanner ? { promoBanner: sanitizePromoBanner(promoBanner) } : {}),
        });
        return ok(res, category, "Kategori berhasil dibuat.", 201);
    } catch (err) {
        next(err);
    }
}

// ── update ────────────────────────────────────────────────────────────────────

export async function update(req, res, next) {
    try {
        const category = await Category.findOne({
            categoryId: req.params.id.toUpperCase(),
            deletedAt: null,
        });
        if (!category) return fail(res, "Category not found.", 404);

        const { name, description, icon, status } = req.body;

        if (name !== undefined) {
            const trimmed = name.trim();
            if (!trimmed) return fail(res, "Nama kategori tidak boleh kosong.");

            const dup = await Category.findOne({
                name: { $regex: `^${trimmed}$`, $options: "i" },
                deletedAt: null,
                _id: { $ne: category._id },
            });
            if (dup) return fail(res, "Nama kategori sudah digunakan.", 409);
            category.name = trimmed;
        }

        if (description !== undefined) category.description = description;
        if (icon !== undefined)        category.icon = icon;
        if (status !== undefined)      category.status = status;
        if (req.body.filterSchema !== undefined) {
            category.filterSchema = sanitizeFilterSchema(req.body.filterSchema);
        }
        if (req.body.promoBanner !== undefined) {
            category.promoBanner = sanitizePromoBanner(req.body.promoBanner);
        }

        await category.save();
        return ok(res, category, "Kategori berhasil diperbarui.");
    } catch (err) {
        next(err);
    }
}

// ── remove (soft delete) ──────────────────────────────────────────────────────

export async function remove(req, res, next) {
    try {
        const category = await Category.findOne({
            categoryId: req.params.id.toUpperCase(),
            deletedAt: null,
        });
        if (!category) return fail(res, "Category not found.", 404);

        category.deletedAt = new Date();
        await category.save();
        return ok(res, null, "Kategori berhasil dihapus.");
    } catch (err) {
        next(err);
    }
}
