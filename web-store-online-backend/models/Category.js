/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : models/Category.js
 * Description : Category Domain Model
 * ----------------------------------------------------------------------
 */

import mongoose from "mongoose";

const { Schema } = mongoose;

const CategorySchema = new Schema(
    {
        categoryId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
            index: true,
        },

        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: 500,
        },

        icon: {
            type: String,
            default: "category",
            trim: true,
        },

        status: {
            type: String,
            enum: ["ACTIVE", "INACTIVE"],
            default: "ACTIVE",
            index: true,
        },

        productCount: {
            type: Number,
            default: 0,
            min: 0,
        },

        // ── Konfigurasi filter khusus kategori ini ──────────────────────────
        // Contoh isi untuk kategori "Storage":
        // [
        //   { key: "Bahan", label: "Bahan / Material", options: ["Besi Anti Karat", "Kain Suede"] },
        //   { key: "Kapasitas", label: "Kapasitas / Ukuran", options: ["Kecil/Laci", "Sedang 10-30L", "Besar >50L"] }
        // ]
        // `key` HARUS sama persis dengan `name` di specifications produk, supaya bisa dicocokkan.
        filterSchema: {
            type: [
                {
                    key: { type: String, required: true, trim: true },
                    label: { type: String, required: true, trim: true },
                    options: { type: [String], default: [] },
                },
            ],
            default: [],
        },

        // ── Banner promo opsional (boleh kosong = tidak tampil) ─────────────
        promoBanner: {
            type: {
                title: { type: String, default: "", trim: true },
                headline: { type: String, default: "", trim: true },
                buttonLabel: { type: String, default: "", trim: true },
                buttonLink: { type: String, default: "", trim: true },
                enabled: { type: Boolean, default: false },
            },
            default: () => ({ title: "", headline: "", buttonLabel: "", buttonLink: "", enabled: false }),
        },

        deletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

// ── Indexes ──────────────────────────────────────────────────────────────────
CategorySchema.index({ name: "text" });
CategorySchema.index({ deletedAt: 1 });

// ── Statics ───────────────────────────────────────────────────────────────────
CategorySchema.statics.findActive = function () {
    return this.find({ deletedAt: null }).sort({ createdAt: 1 });
};

// ── Auto-generate categoryId ──────────────────────────────────────────────────
CategorySchema.pre("validate", async function (next) {
    if (!this.categoryId) {
        const count = await mongoose.model("Category").countDocuments();
        this.categoryId = `CAT-${String(count + 1).padStart(6, "0")}`;
    }
    next();
});

const Category =
    mongoose.models.Category ||
    mongoose.model("Category", CategorySchema);

export default Category;
