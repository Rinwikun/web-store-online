/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : services/masterProduct/MasterProductReadService.js
 * Description : Read Master Product Service (List + Single)
 * Architecture: Enterprise Service Pattern
 * Sprint      : Sprint 22 - Task 22-03.2
 * ----------------------------------------------------------------------
 */

import Repositories from "../../repositories/masterProduct/index.js";
import Mappers from "../../mappers/masterProduct/index.js";
import Errors from "../../errors/index.js";

const MasterProductReadService = {

    /**
     * Get paginated list of master products.
     *
     * @param {Object} queryParams - { page, limit, status, search, category, sort }
     * @returns {Promise<Object>}
     */
    async findAll(queryParams = {}) {

        const page  = Math.max(1, parseInt(queryParams.page, 10)  || 1);
        const limit = Math.min(5000, parseInt(queryParams.limit, 10) || 20);
        const skip  = (page - 1) * limit;

        const filter = {};

        // Mode publik (halaman toko): hanya tampilkan produk siap tayang,
        // sembunyikan DRAFT dan ARCHIVED.
        const isPublic = queryParams.public === "true" || queryParams.public === true;
        if (isPublic) {
            filter.status = { $in: ["READY", "PUBLISHED"] };
        } else if (queryParams.status) {
            filter.status = queryParams.status;
        } else {
            filter.status = { $ne: "DELETED" };
        }
        if (queryParams.category) {
            filter.$or = [
                { categoryId: queryParams.category },
                { category: queryParams.category }
            ];
        }

        // ── Filter Rentang Harga ─────────────────────────────────────────
        // Dibandingkan terhadap "harga yang benar-benar berlaku": offerPrice
        // kalau sedang diskon, kalau tidak pakai sellingPrice biasa.
        const minPrice = queryParams.minPrice !== undefined ? Number(queryParams.minPrice) : null;
        const maxPrice = queryParams.maxPrice !== undefined ? Number(queryParams.maxPrice) : null;
        if ((minPrice !== null && !Number.isNaN(minPrice)) || (maxPrice !== null && !Number.isNaN(maxPrice))) {
            const effectivePrice = {
                $cond: [
                    { $and: [{ $gt: ["$offerPrice", 0] }, { $lt: ["$offerPrice", "$sellingPrice"] }] },
                    "$offerPrice",
                    "$sellingPrice"
                ]
            };
            const bounds = [];
            if (minPrice !== null && !Number.isNaN(minPrice)) bounds.push({ $gte: [effectivePrice, minPrice] });
            if (maxPrice !== null && !Number.isNaN(maxPrice)) bounds.push({ $lte: [effectivePrice, maxPrice] });
            filter.$expr = bounds.length > 1 ? { $and: bounds } : bounds[0];
        }

        // ── Filter Ketersediaan Stok ─────────────────────────────────────
        if (queryParams.inStock === "true") {
            filter.stock = { $gt: 0 };
        }

        // ── Filter Brand / Merek Utama ───────────────────────────────────
        if (queryParams.brand) {
            const brands = String(queryParams.brand)
                .split(",")
                .map((b) => b.trim())
                .filter(Boolean);
            if (brands.length) {
                filter.$and = filter.$and || [];
                const brandConditions = brands.map((b) => ({
                    brand: { $regex: new RegExp(`^${b}$`, "i") }
                }));
                filter.$and.push({ $or: brandConditions });
            }
        }

        // ── Filter Atribut/Specifications (Bahan, Ukuran, Material, dst) ──
        // Dikirim dari frontend sebagai: ?attr[Bahan]=Besi Anti Karat,Kain Suede
        // Express otomatis mem-parse ini jadi object: { Bahan: "Besi Anti Karat,Kain Suede" }
        // Setiap grup atribut di-AND-kan, tapi nilai di dalam satu grup di-OR-kan.
        if (queryParams.attr && typeof queryParams.attr === "object") {
            filter.$and = filter.$and || [];
            Object.entries(queryParams.attr).forEach(([attrKey, rawValue]) => {
                const values = String(rawValue || "")
                    .split(",")
                    .map((v) => v.trim())
                    .filter(Boolean);
                if (values.length) {
                    const firstWord = attrKey.split("/")[0].trim();
                    const keyRegex = new RegExp(`^${firstWord}`, "i");
                    const valRegexes = values.map((v) => new RegExp(`^${v}$`, "i"));
                    filter.$and.push({
                        specifications: {
                            $elemMatch: {
                                name: { $regex: keyRegex },
                                value: { $in: valRegexes }
                            }
                        }
                    });
                }
            });
            if (filter.$and.length === 0) delete filter.$and;
        }

        const searchKeyword = queryParams.search || queryParams.q || queryParams.keyword;
        if (searchKeyword && typeof searchKeyword === "string" && searchKeyword.trim()) {
            const keyword = searchKeyword.trim();
            filter.$and = filter.$and || [];
            filter.$and.push({
                $or: [
                    { name: { $regex: keyword, $options: "i" } },
                    { productId: { $regex: keyword, $options: "i" } },
                    { sku: { $regex: keyword, $options: "i" } },
                    { slug: { $regex: keyword, $options: "i" } },
                    { shortDescription: { $regex: keyword, $options: "i" } },
                    { description: { $regex: keyword, $options: "i" } }
                ]
            });
        }
        const sortMap = {
            default:      { createdAt: -1 },
            nameAsc:    { name: 1 },
            nameDesc:   { name: -1 },
            purchaseAsc:  { purchasePrice: 1 },
            purchaseDesc: { purchasePrice: -1 },
            sellingAsc:   { sellingPrice: 1 },
            sellingDesc:  { sellingPrice: -1 },
            stockAsc:   { stock: 1 },
            stockDesc:  { stock: -1 },
            newest:     { createdAt: -1 },
            oldest:     { createdAt: 1 }
        };
        const sort = sortMap[queryParams.sort] || sortMap.default;

        const [products, total] = await Promise.all([

            Repositories.Read.findAll({
                filter,
                sort,
                skip,
                limit
            }),

            Repositories.Read.count(filter)

        ]);

        return {

            data:  products.map((p) => Mappers.Response.toResponse(p)),

            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }

        };

    },

    /**
     * Get a single master product by its Business ID (productId).
     *
     * @param {String} productId
     * @returns {Promise<Object>}
     */
    async findByProductId(productId) {

        if (!productId || typeof productId !== "string" || !productId.trim()) {

            throw new Errors.ValidationError(
                "Product ID is required.",
                "productId",
                "PRODUCT_ID_REQUIRED"
            );

        }

        const product = await Repositories.Read.findByProductId(
            productId.trim().toUpperCase()
        );

        if (!product) {

            throw new Errors.NotFoundError(
                `Master product with ID '${productId}' not found.`
            );

        }

        return Mappers.Response.toResponse(product);

    }

};

Object.freeze(MasterProductReadService);

export default MasterProductReadService;
