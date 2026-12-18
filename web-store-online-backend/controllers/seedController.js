/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/seedController.js
 * Description : One-time catalog seeding from DummyJSON.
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

const SOURCE_URL = "https://dummyjson.com/products?limit=100";
const PRICE_MULTIPLIER = 16000; // USD -> IDR, dibulatkan per ribuan.
const PER_CATEGORY = 5;         // jumlah produk per kategori toko.

// Kategori yang dipakai halaman-halaman toko.
const STORE_CATEGORIES = [
    { name: "Storage", icon: "inventory_2", description: "Penyimpanan dan penataan rumah." },
    { name: "Comfort", icon: "chair", description: "Kenyamanan ruangan dan perabot." },
    { name: "Purifier", icon: "air", description: "Pembersih dan penjernih udara." },
    { name: "Kitchen", icon: "kitchen", description: "Perlengkapan dapur dan masak." },
    { name: "Home Electronics", icon: "devices", description: "Elektronik rumah tangga." },
    { name: "Bathroom", icon: "bathtub", description: "Perlengkapan kamar mandi." },
];

// Pemetaan kategori DummyJSON -> kategori toko.
const CATEGORY_MAP = {
    furniture: "Comfort",
    "sports-accessories": "Comfort",
    sunglasses: "Comfort",
    "womens-jewellery": "Comfort",
    tops: "Comfort",
    "womens-dresses": "Comfort",
    "womens-bags": "Comfort",
    "womens-shoes": "Comfort",
    "mens-shirts": "Comfort",
    "mens-shoes": "Comfort",
    "mens-watches": "Comfort",
    "womens-watches": "Comfort",
    "home-decoration": "Storage",
    "kitchen-accessories": "Kitchen",
    groceries: "Kitchen",
    "mobile-accessories": "Home Electronics",
    laptops: "Home Electronics",
    tablets: "Home Electronics",
    smartphones: "Home Electronics",
    motorcycle: "Home Electronics",
    vehicle: "Home Electronics",
    beauty: "Bathroom",
    "skin-care": "Bathroom",
    fragrances: "Bathroom",
};

function toRupiah(value) {
    const amount = (Number(value) || 0) * PRICE_MULTIPLIER;
    return Math.max(1000, Math.round(amount / 1000) * 1000);
}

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

/**
 * Bagi produk sumber ke kategori toko sesuai pemetaan. Kategori yang
 * belum cukup diisi dilengkapi dari sisa produk agar tidak ada halaman
 * kategori yang kosong.
 */
function groupByStoreCategory(items) {
    const buckets = new Map(STORE_CATEGORIES.map((definition) => [definition.name, []]));
    const leftovers = [];

    for (const item of items) {
        const storeName = CATEGORY_MAP[item.category];
        const bucket = storeName ? buckets.get(storeName) : null;
        if (bucket && bucket.length < PER_CATEGORY) bucket.push(item);
        else leftovers.push(item);
    }

    let cursor = 0;
    for (const definition of STORE_CATEGORIES) {
        const bucket = buckets.get(definition.name);
        while (bucket.length < PER_CATEGORY && cursor < leftovers.length) {
            bucket.push(leftovers[cursor++]);
        }
    }

    return buckets;
}

function buildProductPayload(item, category, index) {
    const sellingPrice = toRupiah(item.price);
    const purchasePrice = Math.round((sellingPrice * 0.7) / 1000) * 1000;
    const hasDiscount = index % 3 === 0;
    const offerPrice = hasDiscount ? Math.round((sellingPrice * 0.85) / 1000) * 1000 : 0;

    const badges = [];
    if (hasDiscount) badges.push("SALE");
    if (index < 6) badges.push("NEW");

    const images = Array.isArray(item.images) ? item.images : [];
    const dimensions = item.dimensions || {};

    return {
        name: String(item.title || "Produk").slice(0, 200),
        categoryId: category.categoryId,
        category: category.name,
        categoryCode: category.categoryId,
        brand: item.brand || "",
        description: item.description || "",
        shortDescription: String(item.description || "").slice(0, 200),
        thumbnail: item.thumbnail || images[0] || "",
        gallery: images.map((url) => ({ imageUrl: url })),
        specifications: [
            { name: "Brand", value: item.brand || "-" },
            { name: "Rating", value: String(item.rating ?? 0) },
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
            weight: Math.round((Number(item.weight) || 1) * 1000),
            length: Number(dimensions.depth) || 0,
            width: Number(dimensions.width) || 0,
            height: Number(dimensions.height) || 0,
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

        const source = await fetch(SOURCE_URL, { headers: { Accept: "application/json" } });
        if (!source.ok) {
            throw new Error(`Gagal mengambil data DummyJSON (HTTP ${source.status}).`);
        }
        const payload = await source.json();
        const items = Array.isArray(payload.products) ? payload.products : [];

        if (force) {
            await wipeCatalog();
        }

        const categories = await ensureCategories();
        const categoryByName = new Map(categories.map((category) => [category.name, category]));
        const buckets = groupByStoreCategory(items);

        const created = [];
        for (const definition of STORE_CATEGORIES) {
            const category = categoryByName.get(definition.name);
            const bucket = buckets.get(definition.name) || [];
            for (const item of bucket) {
                created.push(
                    await MasterProductCreateService.execute(
                        buildProductPayload(item, category, created.length)
                    )
                );
            }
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
