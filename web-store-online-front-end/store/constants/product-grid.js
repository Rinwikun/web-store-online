/**
 * ----------------------------------------------------------------------
 * Web Store Online - Product Grid Renderer
 * ----------------------------------------------------------------------
 * File        : constants/product-grid.js
 * Description : Me-render produk asli dari backend ke grid halaman toko.
 *               SATU desain card dipakai di SEMUA halaman (home, storage,
 *               cleaner/purifier, comfort, homeelectronics, kitchen,
 *               bathroom) supaya tampilannya konsisten di seluruh toko.
 *               Atribut data-template masih boleh ditulis di HTML untuk
 *               kompatibilitas lama, tapi sekarang tidak lagi mengubah
 *               desain card -- semua halaman otomatis pakai desain yang
 *               sama (gaya halaman Storage) + rating bintang.
 *
 * Cara pakai  : Tambahkan elemen berikut di HTML halaman:
 *   <div data-product-grid data-category="Storage" data-limit="12"
 *        class="grid ..."></div>
 *   <span data-product-count>0</span>                    (opsional)
 *   <select data-sort-select>...</select>                (opsional)
 *   <div data-pagination></div>                          (opsional)
 *
 *               Lalu muat script:
 *   <script src="../constants/store-api.js"></script>
 *   <script src="../constants/product-grid.js"></script>
 * ----------------------------------------------------------------------
 */

(function () {
    "use strict";

    const PLACEHOLDER_IMG =
        "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="#e5e2dd"/><text x="50%" y="50%" fill="#73796d" font-family="sans-serif" font-size="18" text-anchor="middle" dominant-baseline="middle">Tanpa Gambar</text></svg>'
        );

    const SORT_MAP = {
        popular: "default",
        "price-asc": "sellingAsc",
        "price-desc": "sellingDesc",
        newest: "newest",
    };

    // Cache nama kategori per halaman (categoryId/categoryName -> nama tampil)
    let categoryLabelMap = null;

    // ── Util ─────────────────────────────────────────────────────────────────

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    /** URL halaman detail produk. */
    function detailUrl(product) {
        return "../detail/detail.html?product=" + encodeURIComponent(product.productId || "");
    }

    /** Bungkus kartu dengan link ke halaman detail. */
    function linkWrap(product, innerHtml) {
        return '<a href="' + detailUrl(product) + '" class="block h-full">' + innerHtml + "</a>";
    }

    function badgeHtml(badge, positionClass) {
        const label = escapeHtml(String(badge || "").replace(/_/g, " "));
        const style = /SALE/i.test(badge)
            ? "bg-error text-on-error"
            : /NEW/i.test(badge)
                ? "bg-primary text-on-primary"
                : "bg-tertiary-container text-white";
        return (
            '<div class="absolute ' + positionClass +
            ' z-10 ' + style +
            ' px-2 py-1 rounded text-label-sm font-bold uppercase">' +
            label + "</div>"
        );
    }

    function priceHtml(product, priceClass) {
        const hasDiscount =
            product.offerPrice > 0 && product.offerPrice < product.sellingPrice;
        if (hasDiscount) {
            return (
                '<div class="flex items-center gap-2 flex-wrap">' +
                '<p class="text-primary font-bold ' + priceClass + '">' +
                StoreAPI.formatRupiah(product.offerPrice) + "</p>" +
                '<p class="text-label-sm text-on-surface-variant line-through opacity-50">' +
                StoreAPI.formatRupiah(product.sellingPrice) + "</p>" +
                "</div>"
            );
        }
        return (
            '<p class="text-primary font-bold ' + priceClass + '">' +
            StoreAPI.formatRupiah(product.sellingPrice) + "</p>"
        );
    }

    /**
     * Baris rating bintang kecil. Siap dipakai begitu sistem review asli
     * tersedia (product.rating = rata-rata 0-5, product.reviewCount = jumlah
     * ulasan). Selama belum ada data, tampil rapi sebagai "Belum ada ulasan".
     */
    function ratingHtml(product) {
        const rating = Math.max(0, Math.min(5, Number(product.rating) || 0));
        const reviewCount = Number(product.reviewCount) || 0;
        const rounded = Math.round(rating);

        let stars = "";
        for (let i = 1; i <= 5; i++) {
            const filled = i <= rounded && reviewCount > 0;
            stars +=
                '<span class="material-symbols-outlined text-[14px] leading-none ' +
                (filled ? "text-tertiary" : "text-outline-variant") + '"' +
                (filled ? " style=\"font-variation-settings: 'FILL' 1;\"" : "") +
                ">star</span>";
        }

        const label =
            reviewCount > 0
                ? '<span class="font-bold text-on-surface">' + rating.toFixed(1) + "</span>" +
                  ' <span class="text-on-surface-variant">(' + reviewCount + ")</span>"
                : '<span class="text-on-surface-variant">Belum ada ulasan</span>';

        return (
            '<div class="flex items-center gap-1 mt-1">' +
            '<div class="flex items-center gap-0.5">' + stars + "</div>" +
            '<span class="text-label-sm font-label-sm">' + label + "</span>" +
            "</div>"
        );
    }

    /** Nama kategori untuk ditampilkan (bukan kode mentah seperti "CAT-000001"). */
    function categoryLabel(product) {
        const raw = product.category || "";
        if (categoryLabelMap && categoryLabelMap[raw]) return categoryLabelMap[raw];
        // Fallback: kalau bukan kode CAT-xxxxx, kemungkinan sudah nama biasa.
        return /^CAT-/i.test(raw) ? "" : raw;
    }

    // ── Card Template (SATU desain, dipakai semua halaman) ──────────────────

    function productCard(product) {
        const badges = Array.isArray(product.badges) ? product.badges : [];
        const badgesHtml = badges.length
            ? badgeHtml(badges[0], "top-3 left-3")
            : "";
        const subtitle = escapeHtml(
            categoryLabel(product) || product.brand || product.sku || ""
        );
        const stockNote =
            Number(product.stock) > 0
                ? "Stok: " + Number(product.stock)
                : "Stok habis";

        return linkWrap(
            product,
            '<div class="product-card-hover flex flex-col group h-full">' +
            '<div class="relative aspect-[4/5] bg-surface-container-highest rounded-2xl overflow-hidden mb-4">' +
            badgesHtml +
            '<img alt="' + escapeHtml(product.name) + '" loading="lazy" ' +
            'class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" ' +
            'src="' + escapeHtml(product.thumbnail || PLACEHOLDER_IMG) + '" ' +
            'onerror="this.onerror=null;this.src=\'' + PLACEHOLDER_IMG + '\';"/>' +
            '<div class="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300"></div>' +
            '<button data-add-to-cart="' + escapeHtml(product.productId || "") + '" ' +
            'class="absolute bottom-4 right-4 bg-surface w-10 h-10 rounded-full shadow-lg flex items-center justify-center text-primary opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">' +
            '<span class="material-symbols-outlined">add_shopping_cart</span>' +
            "</button>" +
            "</div>" +
            '<div class="space-y-1">' +
            (subtitle
                ? '<p class="text-label-sm font-label-sm text-secondary uppercase tracking-widest truncate">' +
                  subtitle + "</p>"
                : "") +
            '<h3 class="font-headline-md text-[18px] text-on-surface font-semibold truncate">' +
            escapeHtml(product.name) + "</h3>" +
            priceHtml(product, "text-headline-md") +
            ratingHtml(product) +
            '<div class="flex items-center gap-1 mt-2">' +
            '<span class="material-symbols-outlined text-[14px] text-tertiary" style="font-variation-settings: \'FILL\' 1;">inventory_2</span>' +
            '<span class="text-label-sm font-label-sm">' + stockNote + "</span>" +
            "</div>" +
            "</div>" +
            "</div>"
        );
    }

    function emptyStateHtml(message) {
        return (
            '<div class="col-span-full py-16 flex flex-col items-center justify-center text-center gap-3">' +
            '<span class="material-symbols-outlined text-5xl text-outline-variant">inventory_2</span>' +
            '<p class="font-headline-md text-headline-md text-on-surface">' +
            escapeHtml(message || "Belum ada produk") + "</p>" +
            '<p class="text-on-surface-variant text-body-md">Produk yang ditambahkan lewat halaman admin akan tampil di sini.</p>' +
            "</div>"
        );
    }

    function errorStateHtml(message) {
        return (
            '<div class="col-span-full py-16 flex flex-col items-center justify-center text-center gap-3">' +
            '<span class="material-symbols-outlined text-5xl text-error">error</span>' +
            '<p class="font-headline-md text-headline-md text-on-surface">Gagal memuat produk</p>' +
            '<p class="text-on-surface-variant text-body-md">' +
            escapeHtml(message || "Periksa koneksi ke server backend.") + "</p>" +
            "</div>"
        );
    }

    // ── Pagination ───────────────────────────────────────────────────────────

    function renderPagination(container, pagination, onPageChange) {
        if (!container) return;
        const totalPages = Number(pagination.totalPages) || 1;
        const page = Number(pagination.page) || 1;
        if (totalPages <= 1) {
            container.innerHTML = "";
            return;
        }

        const buttonBase =
            "w-10 h-10 rounded-xl border border-outline-variant font-bold hover:bg-surface-container-low transition-colors";
        let html =
            '<button data-page="' + (page - 1) + '" ' + (page <= 1 ? "disabled" : "") +
            ' class="' + buttonBase + ' flex items-center justify-center disabled:opacity-40">' +
            '<span class="material-symbols-outlined">chevron_left</span></button>';

        for (let i = 1; i <= totalPages; i++) {
            if (i === page) {
                html +=
                    '<button class="w-10 h-10 rounded-xl bg-primary text-on-primary font-bold">' +
                    i + "</button>";
            } else if (
                i === 1 || i === totalPages || Math.abs(i - page) <= 1
            ) {
                html +=
                    '<button data-page="' + i + '" class="' + buttonBase + '">' +
                    i + "</button>";
            } else if (
                i === page - 2 || i === page + 2
            ) {
                html += '<span class="px-2">...</span>';
            }
        }

        html +=
            '<button data-page="' + (page + 1) + '" ' + (page >= totalPages ? "disabled" : "") +
            ' class="' + buttonBase + ' flex items-center justify-center disabled:opacity-40">' +
            '<span class="material-symbols-outlined">chevron_right</span></button>';

        container.innerHTML = html;
        container.querySelectorAll("[data-page]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const target = Number(btn.dataset.page);
                if (target >= 1 && target <= totalPages) onPageChange(target);
            });
        });
    }

    // ── Main Controller ──────────────────────────────────────────────────────

    async function ensureCategoryLabelMap() {
        if (categoryLabelMap) return categoryLabelMap;
        try {
            const categories = await StoreAPI.getCategories();
            categoryLabelMap = {};
            categories.forEach((c) => {
                const name = c.name || "";
                if (c.categoryId) categoryLabelMap[c.categoryId] = name;
                if (c.id) categoryLabelMap[c.id] = name;
                if (c._id) categoryLabelMap[c._id] = name;
                if (name) categoryLabelMap[name] = name;
            });
        } catch (e) {
            categoryLabelMap = {}; // gagal ambil kategori, tetap lanjut tanpa label
        }
        return categoryLabelMap;
    }

    async function initGrid(grid) {
        const categoryName = grid.dataset.category || "";
        const isAll =
            !categoryName || categoryName === "*" || categoryName.toLowerCase() === "all";
        const limit = Number(grid.dataset.limit) || 12;
        const countEl = document.querySelector("[data-product-count]");
        const sortSelect = document.querySelector("[data-sort-select]");
        const paginationEl = document.querySelector("[data-pagination]");
        const filterContainer = document.querySelector("[data-category-filters]") || document.querySelector("aside .bg-surface-container-low");

        const state = {
            page: 1,
            sort: "default",
            minPrice: undefined,
            maxPrice: undefined,
            brand: [],
            attr: {}
        };

        await ensureCategoryLabelMap();

        // ── Dynamic Filter Rendering from Category filterSchema ─────────────
        async function setupDynamicFilters() {
            if (!filterContainer) return;

            let schema = [];
            try {
                const categories = await StoreAPI.getCategories();
                const matchedCat = (categories || []).find((c) => {
                    const cName = (c.name || "").toLowerCase().trim();
                    const target = (categoryName || "").toLowerCase().trim();
                    return cName === target ||
                           (c.categoryId && c.categoryId.toLowerCase() === target) ||
                           (target.includes("cleaner") && (cName === "purifier" || cName.includes("cleaner"))) ||
                           (target.includes("purifier") && (cName === "cleaner" || cName.includes("purifier"))) ||
                           (target.includes("electronics") && cName.includes("electronics")) ||
                           (target.includes("comfort") && cName.includes("comfort")) ||
                           (target.includes("storage") && cName.includes("storage")) ||
                           (target.includes("kitchen") && cName.includes("kitchen")) ||
                           (target.includes("bathroom") && cName.includes("bathroom"));
                });

                if (matchedCat && Array.isArray(matchedCat.filterSchema)) {
                    schema = matchedCat.filterSchema;
                }
            } catch (err) {
                console.warn("[product-grid] Gagal mengambil filterSchema kategori:", err);
            }

            // Build dynamic filter groups HTML
            let schemaHtml = "";
            if (schema.length > 0) {
                schemaHtml = schema.map((entry) => {
                    const opts = Array.isArray(entry.options) ? entry.options : [];
                    if (!opts.length) return "";

                    const groupKey = entry.key || entry.label;
                    const isBrand = /brand/i.test(groupKey);

                    return `
                        <div class="space-y-3 pt-3 border-t border-outline-variant/30" data-filter-section="${escapeHtml(groupKey)}">
                            <span class="font-label-md text-label-md font-bold text-on-surface block uppercase tracking-wider">
                                ${escapeHtml(entry.label || entry.key)}
                            </span>
                            <div class="space-y-2.5 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                                ${opts.map((opt) => `
                                    <label class="flex items-center gap-3 cursor-pointer group">
                                        <input ${isBrand ? 'data-filter-group="brand"' : `data-filter-group="${escapeHtml(groupKey)}"`} value="${escapeHtml(opt)}" type="checkbox"
                                            class="w-4 h-4 rounded border-outline text-primary focus:ring-primary focus:ring-offset-0 transition-all cursor-pointer" />
                                        <span class="text-body-md font-body-md text-on-surface-variant group-hover:text-primary transition-colors">${escapeHtml(opt)}</span>
                                    </label>
                                `).join("")}
                            </div>
                        </div>
                    `;
                }).join("");
            }

            filterContainer.innerHTML = `
                <!-- Header Filter -->
                <div class="flex items-center justify-between pb-3 border-b border-outline-variant/30">
                    <h3 class="font-headline-md text-headline-md text-on-surface font-semibold">Filter</h3>
                    <button type="button" data-filter-reset
                        class="text-label-sm font-label-sm font-bold text-primary hover:text-primary/80 hover:underline transition-colors flex items-center gap-1">
                        <span class="material-symbols-outlined text-[16px]">restart_alt</span>
                        Reset Filter
                    </button>
                </div>

                <!-- Filter Harga -->
                <div class="space-y-3">
                    <span class="font-label-md text-label-md font-bold text-on-surface block uppercase tracking-wider">
                        Filter Harga
                    </span>
                    <div class="grid grid-cols-2 gap-2">
                        <div class="space-y-1">
                            <label class="text-[11px] font-label-sm font-semibold uppercase text-on-surface-variant">MIN</label>
                            <div class="relative">
                                <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-on-surface-variant font-medium">Rp</span>
                                <input data-filter-min-price
                                    type="number" min="0" placeholder="0"
                                    class="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-8 pr-2.5 py-2 text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all" />
                            </div>
                        </div>
                        <div class="space-y-1">
                            <label class="text-[11px] font-label-sm font-semibold uppercase text-on-surface-variant">MAX</label>
                            <div class="relative">
                                <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-on-surface-variant font-medium">Rp</span>
                                <input data-filter-max-price
                                    type="number" min="0" placeholder="Max"
                                    class="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-8 pr-2.5 py-2 text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all" />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Dynamic Filter Groups -->
                ${schemaHtml}
            `;

            bindFilterEvents();
        }

        function collectFilters() {
            const minInput = document.querySelector("[data-filter-min-price]");
            const maxInput = document.querySelector("[data-filter-max-price]");
            const min = minInput ? minInput.value.trim() : "";
            const max = maxInput ? maxInput.value.trim() : "";
            state.minPrice = min ? Number(min) : undefined;
            state.maxPrice = max ? Number(max) : undefined;

            const selectedBrands = [];
            const selectedAttrs = {};

            document.querySelectorAll("[data-filter-group]:checked").forEach((cb) => {
                const group = cb.dataset.filterGroup;
                const val = cb.value;
                if (!group || !val) return;

                if (group.toLowerCase() === "brand") {
                    if (!selectedBrands.includes(val)) selectedBrands.push(val);
                } else {
                    if (!selectedAttrs[group]) {
                        selectedAttrs[group] = [];
                    }
                    if (!selectedAttrs[group].includes(val)) {
                        selectedAttrs[group].push(val);
                    }
                }
            });

            document.querySelectorAll("[data-filter-brand]:checked").forEach((cb) => {
                const val = cb.value;
                if (val && !selectedBrands.includes(val)) {
                    selectedBrands.push(val);
                }
            });

            state.brand = selectedBrands;

            // Convert array of values to comma-separated strings for attr query
            const attrParams = {};
            Object.entries(selectedAttrs).forEach(([k, vals]) => {
                if (vals.length) {
                    attrParams[k] = vals.join(",");
                }
            });
            state.attr = attrParams;
        }

        function bindFilterEvents() {
            const minPriceInput = document.querySelector("[data-filter-min-price]");
            const maxPriceInput = document.querySelector("[data-filter-max-price]");
            const filterCheckboxes = document.querySelectorAll("[data-filter-group], [data-filter-brand]");
            const resetFilterBtn = document.querySelector("[data-filter-reset]");

            // Debounce helper for price inputs
            let debounceTimer = null;
            function onPriceInputChange() {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    collectFilters();
                    state.page = 1;
                    load();
                }, 350);
            }

            if (minPriceInput) {
                minPriceInput.addEventListener("input", onPriceInputChange);
            }
            if (maxPriceInput) {
                maxPriceInput.addEventListener("input", onPriceInputChange);
            }

            // Checkbox change handlers
            filterCheckboxes.forEach((cb) => {
                cb.addEventListener("change", () => {
                    collectFilters();
                    state.page = 1;
                    load();
                });
            });

            // Reset filter button
            if (resetFilterBtn) {
                resetFilterBtn.addEventListener("click", () => {
                    if (minPriceInput) minPriceInput.value = "";
                    if (maxPriceInput) maxPriceInput.value = "";
                    document.querySelectorAll("[data-filter-group], [data-filter-brand]").forEach((cb) => {
                        cb.checked = false;
                    });
                    state.minPrice = undefined;
                    state.maxPrice = undefined;
                    state.brand = [];
                    state.attr = {};
                    state.page = 1;
                    load();
                });
            }
        }

        async function load() {
            grid.setAttribute("aria-busy", "true");
            grid.style.opacity = "0.6";

            const params = {
                page: state.page,
                limit,
                sort: state.sort,
                ...(state.minPrice !== undefined ? { minPrice: state.minPrice } : {}),
                ...(state.maxPrice !== undefined ? { maxPrice: state.maxPrice } : {}),
                ...(state.brand && state.brand.length ? { brand: state.brand.join(",") } : {}),
                ...(state.attr && Object.keys(state.attr).length ? { attr: state.attr } : {})
            };

            let result;
            try {
                result = isAll
                    ? await StoreAPI.getProducts(params)
                    : await StoreAPI.getProductsByCategoryName(categoryName, params);
            } catch (err) {
                grid.innerHTML = errorStateHtml(err.message);
                grid.style.opacity = "1";
                grid.removeAttribute("aria-busy");
                if (countEl) countEl.textContent = "0";
                if (paginationEl) paginationEl.innerHTML = "";
                return;
            }

            const products = result.products || [];
            const pagination = result.pagination || {};

            if (!products.length) {
                grid.innerHTML = emptyStateHtml(
                    isAll ? "" : "Belum ada produk yang sesuai dengan filter ini"
                );
            } else {
                grid.innerHTML = products.map(productCard).join("");
            }

            if (countEl) {
                countEl.textContent = String(pagination.total ?? products.length);
            }

            renderPagination(paginationEl, pagination, (target) => {
                state.page = target;
                load().then(() => {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                });
            });

            grid.style.opacity = "1";
            grid.removeAttribute("aria-busy");
        }

        if (sortSelect) {
            sortSelect.addEventListener("change", () => {
                state.sort = SORT_MAP[sortSelect.value] || "default";
                state.page = 1;
                load();
            });
        }

        // Setup dynamic filters from category schema
        await setupDynamicFilters();
        await load();
    }

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll("[data-product-grid]").forEach(initGrid);

        // Muat modul keranjang (tombol Add to Cart + badge topbar)
        // jika halaman belum menyertakannya secara eksplisit.
        if (!window.StoreCart) {
            const script = document.createElement("script");
            script.src = "../constants/cart.js";
            document.head.appendChild(script);
        }
    });
})();