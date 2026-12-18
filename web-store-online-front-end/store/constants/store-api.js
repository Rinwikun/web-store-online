/**
 * ----------------------------------------------------------------------
 * Web Store Online - Storefront API Helper
 * ----------------------------------------------------------------------
 * File        : constants/store-api.js
 * Description : Shared API helper untuk halaman toko publik (home,
 *               storage, cleaner, comfort, homeelectronics, kitchen,
 *               bathroom). Mengambil data asli dari backend Express.
 *
 * Usage       : <script src="../constants/store-api.js"></script>
 *               lalu gunakan window.StoreAPI
 * ----------------------------------------------------------------------
 */

(function () {
    "use strict";

    const API_ORIGIN = ["localhost", "127.0.0.1"].includes(window.location.hostname)
        ? `http://${window.location.hostname}:5000`
        : window.location.origin;
    const API_BASE_URL = `${API_ORIGIN}/api`;
    const IMAGE_BASE_URL = `${API_ORIGIN}/uploads`;

    let categoriesCache = null;

    // ── Helpers ──────────────────────────────────────────────────────────────

    function buildQueryString(params) {
        if (!params) return "";
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, val]) => {
            if (val === undefined || val === null || val === "") return;
            if (typeof val === "object" && !Array.isArray(val)) {
                Object.entries(val).forEach(([subKey, subVal]) => {
                    if (subVal !== undefined && subVal !== null && subVal !== "") {
                        searchParams.append(`${key}[${subKey}]`, String(subVal));
                    }
                });
            } else if (Array.isArray(val)) {
                if (val.length) searchParams.append(key, val.join(","));
            } else {
                searchParams.append(key, String(val));
            }
        });
        const str = searchParams.toString();
        return str ? "?" + str : "";
    }

    async function handleResponse(response) {
        let payload;
        try {
            payload = await response.json();
        } catch (e) {
            throw new Error("Gagal membaca respons server.");
        }
        if (!response.ok) {
            const message =
                payload?.message ||
                "HTTP Error: " + response.status + " " + response.statusText;
            throw new Error(message);
        }
        return payload;
    }

    /**
     * Ubah path relatif gambar dari backend menjadi URL absolut.
     */
    function resolveImageUrl(imagePath) {
        if (!imagePath) return null;
        if (imagePath.startsWith("http")) return imagePath;

        const cleanBaseUrl = IMAGE_BASE_URL.replace(/\/$/, "");
        const cleanPath = imagePath.replace(/^\//, "");
        if (cleanPath.startsWith("uploads/")) {
            return cleanBaseUrl.replace(/\/uploads$/, "") + "/" + cleanPath;
        }
        return cleanBaseUrl + "/" + cleanPath;
    }

    /**
     * Format angka menjadi Rupiah, contoh: 149000 -> "Rp 149.000".
     */
    function formatRupiah(value) {
        const num = Number(value) || 0;
        return "Rp " + num.toLocaleString("id-ID");
    }

    // ── API Methods ──────────────────────────────────────────────────────────

    /**
     * Ambil semua kategori (dikelola lewat halaman admin kategori).
     * Hasil di-cache sekali per halaman.
     */
    async function getCategories() {
        if (categoriesCache) return categoriesCache;
        const payload = await handleResponse(
            await fetch(API_BASE_URL + "/admin/categories", {
                method: "GET",
                credentials: "include",
                headers: { Accept: "application/json" },
            })
        );
        categoriesCache = Array.isArray(payload.data) ? payload.data : [];
        return categoriesCache;
    }

    /**
     * Cari kategori berdasarkan nama (case-insensitive).
     * Kategori ini berasal dari halaman admin/kategori.
     */
    async function findCategoryByName(name) {
        if (!name) return null;
        const categories = await getCategories();
        const target = String(name).trim().toLowerCase();
        return (
            categories.find(
                (c) => String(c.name || "").trim().toLowerCase() === target
            ) || null
        );
    }

    /**
     * Ambil daftar produk master dengan filter/paginasi.
     * Halaman publik selalu memakai mode public=true sehingga produk
     * berstatus DRAFT/ARCHIVED tidak ikut tampil.
     * @param {Object} params - { page, limit, search, category, sort }
     * @returns {Promise<{products: Array, pagination: Object}>}
     */
    async function getProducts(params = {}) {
        const payload = await handleResponse(
            await fetch(
                API_BASE_URL +
                    "/admin/master-products" +
                    buildQueryString({ public: "true", ...params }),
                {
                    method: "GET",
                    credentials: "include",
                    headers: { Accept: "application/json" },
                }
            )
        );
        const products = (Array.isArray(payload.data) ? payload.data : []).map(
            (p) => ({
                ...p,
                thumbnail: resolveImageUrl(p.thumbnail || p.image),
            })
        );
        return { products, pagination: payload.pagination || {} };
    }

    /**
     * Ambil produk untuk satu kategori berdasarkan NAMA kategori
     * (nama yang sama dengan yang dibuat di halaman admin kategori).
     * Mencoba filter dengan categoryId dulu, fallback ke nama kategori.
     */
    async function getProductsByCategoryName(categoryName, params = {}) {
        const category = await findCategoryByName(categoryName);
        const baseParams = { ...params };

        if (category) {
            const byId = await getProducts({
                ...baseParams,
                category: category.categoryId,
            });
            if (byId.pagination.total > 0 || byId.products.length > 0) {
                return { ...byId, category };
            }
            // Fallback: produk mungkin menyimpan nama kategori langsung.
            const byName = await getProducts({
                ...baseParams,
                category: category.name,
            });
            return { ...byName, category };
        }

        // Kategori belum dibuat di admin: coba cocokkan dengan nama mentah.
        const byRawName = await getProducts({
            ...baseParams,
            category: categoryName,
        });
        return { ...byRawName, category: null };
    }

    /**
     * Ambil satu produk berdasarkan productId (untuk halaman detail).
     */
    async function getProductById(productId) {
        const payload = await handleResponse(
            await fetch(
                API_BASE_URL +
                    "/admin/master-products/" +
                    encodeURIComponent(productId),
                {
                    method: "GET",
                    credentials: "include",
                    headers: { Accept: "application/json" },
                }
            )
        );
        const p = payload.data || {};
        return {
            ...p,
            thumbnail: resolveImageUrl(p.thumbnail || p.image),
            gallery: (Array.isArray(p.gallery) ? p.gallery : []).map((g) => ({
                ...g,
                imageUrl: resolveImageUrl(g.imageUrl),
            })),
        };
    }

    /**
     * Buat pesanan baru (dipanggil dari halaman checkout).
     */
    async function createOrder(orderData) {
        const payload = await handleResponse(
            await fetch(API_BASE_URL + "/admin/orders", {
                method: "POST",
                credentials: "include",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(orderData),
            })
        );
        return payload.data;
    }

    /**
     * Ambil satu pesanan berdasarkan orderId (untuk halaman payment).
     */
    async function getOrderById(orderId) {
        const payload = await handleResponse(
            await fetch(
                API_BASE_URL + "/admin/orders/" + encodeURIComponent(orderId),
                {
                    method: "GET",
                    credentials: "include",
                    headers: { Accept: "application/json" },
                }
            )
        );
        return payload.data;
    }

    /**
     * Perbarui status pesanan/pembayaran.
     */
    async function updateOrderStatus(orderId, statuses) {
        const payload = await handleResponse(
            await fetch(
                API_BASE_URL +
                    "/admin/orders/" +
                    encodeURIComponent(orderId) +
                    "/status",
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        Accept: "application/json",
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(statuses),
                }
            )
        );
        return payload.data;
    }

    /**
     * Unggah bukti transfer untuk pesanan (multipart form, field "proof").
     */
    async function uploadTransferProof(orderId, file) {
        const formData = new FormData();
        formData.append("proof", file);
        const payload = await handleResponse(
            await fetch(
                API_BASE_URL +
                    "/admin/orders/" +
                    encodeURIComponent(orderId) +
                    "/proof",
                {
                    method: "PUT",
                    credentials: "include",
                    body: formData,
                }
            )
        );
        return payload.data;
    }

    /**
     * Pelanggan menandai pesanan sudah diterima (status Pengiriman → Selesai).
     */
    async function confirmOrderReceived(orderId, customerEmail) {
        const payload = await handleResponse(
            await fetch(
                API_BASE_URL +
                    "/admin/orders/" +
                    encodeURIComponent(orderId) +
                    "/confirm-received",
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        Accept: "application/json",
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ customerEmail: customerEmail || "" }),
                }
            )
        );
        return payload.data;
    }

    // ── Customer Authentication ─────────────────────────────────────────────

    const CUSTOMER_SESSION_KEY = "wso_customer";
    const CUSTOMER_TOKEN_KEY = "wso_customer_token";

    /**
     * Daftarkan pelanggan baru. Data juga akan muncul di halaman admin
     * User List (GET /api/admin/customers).
     * @param {Object} data - { name, phone, address, district, email, password }
     */
    async function registerCustomer(data) {
        const payload = await handleResponse(
            await fetch(API_BASE_URL + "/auth/register", {
                method: "POST",
                credentials: "include",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            })
        );
        return payload.data;
    }

    /**
     * Login pelanggan (identifier bisa email atau nomor HP).
     * @param {Object} data - { identifier, password }
     */
    async function loginCustomer(data) {
        const payload = await handleResponse(
            await fetch(API_BASE_URL + "/auth/login", {
                method: "POST",
                credentials: "include",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            })
        );
        return payload.data;
    }

    /** Simpan sesi pelanggan yang sedang login ke localStorage. */
    function saveCustomerSession(customer, token) {
        localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(customer));
        if (token) localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    }

    /** Ambil sesi pelanggan yang sedang login (null jika belum login). */
    function getCustomerSession() {
        try {
            const raw = localStorage.getItem(CUSTOMER_SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    /** Hapus sesi pelanggan (logout). */
    function clearCustomerSession() {
        localStorage.removeItem(CUSTOMER_SESSION_KEY);
        localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    }

    window.StoreAPI = {
        API_BASE_URL,
        IMAGE_BASE_URL,
        resolveImageUrl,
        formatRupiah,
        getCategories,
        findCategoryByName,
        getProducts,
        getProductsByCategoryName,
        getProductById,
        createOrder,
        getOrderById,
        updateOrderStatus,
        uploadTransferProof,
        confirmOrderReceived,
        registerCustomer,
        loginCustomer,
        saveCustomerSession,
        getCustomerSession,
        clearCustomerSession,
    };
})();
