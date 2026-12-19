/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/seedController.js
 * Description : One-time catalog seeding dari katalog dummy kurasi
 *               (toko Prabotan / perabotan rumah tangga).
 * ----------------------------------------------------------------------
 *
 * Endpoint:
 *   POST /api/admin/seed-dummy-catalog
 *   POST /api/admin/seed-dummy-catalog?force=1   (hapus lalu isi ulang)
 *
 * Tanpa `force`, endpoint hanya berjalan bila koleksi master_products
 * masih kosong. Dengan `force`, isi koleksi master_products & categories
 * dihapus lebih dulu (dipakai untuk mengisi ulang data dummy).
 *
 * Produk dibuat lewat MasterProductCreateService agar seluruh field
 * turunan (productId, sku, slug, secretKey) konsisten dengan alur normal.
 * ----------------------------------------------------------------------
 */

import { supabase, throwSupabaseError } from "../database/supabase.js";
import Category from "../models/Category.js";
import MasterProduct from "../models/MasterProduct.js";
import MasterProductCreateService from "../services/masterProduct/MasterProductCreateService.js";
import { STORE_CATEGORIES, DUMMY_CATALOG } from "../seeds/dummyCatalog.js";
import { PRODUCT_IMAGES } from "../seeds/dummyCatalogImages.js";

/** Buat kategori toko bila belum ada, kembalikan daftarnya. */
async function ensureCategories() {
    const categories = [];
    for (const definition of STORE_CATEGORIES) {
        let category = await Category.findOne({ name: definition.name, deletedAt: null });
        if (!category) {
            category = await Category.create({
                name: definition.name,
                description: definition.description,
                icon: definition.icon,
                status: "ACTIVE",
            });
        }
        categories.push(category);
    }
    return categories;
}

/** Hapus seluruh dokumen katalog (produk & kategori) sebelum isi ulang. */
async function wipeCatalog() {
    const { error } = await supabase
        .from("app_documents")
        .delete()
        .in("collection", ["master_products", "categories"]);
    throwSupabaseError(error, "Wipe dummy catalog");
}

/** Susun payload produk dari satu entri katalog kurasi. */
function buildProductPayload(item, category, index) {
    const sellingPrice = Math.round(Number(item.price) / 1000) * 1000;
    const purchasePrice = Math.round((sellingPrice * 0.7) / 1000) * 1000;
    const hasDiscount = index % 3 === 0;
    const offerPrice = hasDiscount ? Math.round((sellingPrice * 0.85) / 1000) * 1000 : 0;
    const thumbnail = PRODUCT_IMAGES[item.name] || "";

    const badges = [];
    if (hasDiscount) badges.push("SALE");
    if (index < 6) badges.push("NEW");

    return {
        name: String(item.name).slice(0, 200),
        categoryId: category.categoryId,
        category: category.name,
        categoryCode: category.categoryId,
        brand: item.brand || "",
        description: item.desc || "",
        shortDescription: String(item.desc || "").slice(0, 200),
        thumbnail,
        gallery: [{ imageUrl: thumbnail }],
        specifications: [
            { name: "Brand", value: item.brand || "-" },
            { name: "Kategori", value: category.name },
        ],
        purchasePrice,
        sellingPrice,
        offerPrice,
        minimumOfferPrice: 0,
        stock: Number(item.stock) || 0,
        reservedStock: 0,
        minimumStock: 5,
        badges,
        featured: index < 6,
        status: "PUBLISHED",
        visibility: "PUBLIC",
        isPublished: true,
        shipping: {
            weight: 1500,
            length: 30,
            width: 25,
            height: 20,
            weightUnit: "g",
            dimensionUnit: "cm",
        },
    };
}

export async function seedDummyCatalog(request, response, next) {
    try {
        const force =
            request.query.force === "1" ||
            request.query.force === "true" ||
            request.body?.force === true;

        const existing = await MasterProduct.countDocuments({});
        if (existing > 0 && !force) {
            return response.status(409).json({
                success: false,
                message: `Katalog sudah berisi ${existing} produk. Kirim ?force=1 untuk mengisi ulang.`,
            });
        }

        if (force) {
            await wipeCatalog();
        }

        const categories = await ensureCategories();
        const categoryByName = new Map(categories.map((category) => [category.name, category]));

        const created = [];
        for (const item of DUMMY_CATALOG) {
            const category = categoryByName.get(item.category);
            if (!category) continue;
            created.push(
                await MasterProductCreateService.execute(
                    buildProductPayload(item, category, created.length)
                )
            );
        }

        return response.status(201).json({
            success: true,
            message: `${force ? "Seed ulang" : "Seed"} selesai: ${created.length} produk dan ${categories.length} kategori dibuat.`,
            data: { products: created.length, categories: categories.length },
        });
    } catch (error) {
        next(error);
    }
}

export default { seedDummyCatalog };
