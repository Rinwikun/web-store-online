/**
 * ----------------------------------------------------------------------
 * Web Store Online - Shopping Cart (localStorage)
 * ----------------------------------------------------------------------
 * File        : constants/cart.js
 * Description : Keranjang belanja bersama untuk halaman publik
 *               (detail, shoppingcart, checkout, payment). Data disimpan
 *               di localStorage sehingga konsisten antar halaman.
 *               Juga menangani:
 *               - tombol [data-add-to-cart] di semua halaman
 *               - badge jumlah item di topbar
 *
 * Dependency  : constants/store-api.js (untuk fetch produk saat add)
 *
 * Usage       : <script src="../constants/store-api.js"></script>
 *               <script src="../constants/cart.js"></script>
 *               lalu gunakan window.StoreCart
 * ----------------------------------------------------------------------
 */

(function () {
    "use strict";

    const CART_KEY = "wso_cart_items";

    // ── Storage ──────────────────────────────────────────────────────────────

    function getItems() {
        try {
            const raw = localStorage.getItem(CART_KEY);
            const items = raw ? JSON.parse(raw) : [];
            return Array.isArray(items) ? items : [];
        } catch (e) {
            return [];
        }
    }

    function saveItems(items) {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
        refreshBadge();
        document.dispatchEvent(new CustomEvent("cart:changed"));
    }

    // ── Harga ────────────────────────────────────────────────────────────────

    /** Harga efektif produk backend (pakai offerPrice jika ada diskon). */
    function effectivePrice(product) {
        const offer = Number(product.offerPrice) || 0;
        const selling = Number(product.sellingPrice) || 0;
        return offer > 0 && offer < selling ? offer : selling;
    }

    // ── Operasi Keranjang ────────────────────────────────────────────────────

    /**
     * Tambah produk ke keranjang (merge jika sudah ada).
     * @param {Object} product - produk dari backend / StoreAPI
     * @param {number} qty
     */
    function add(product, qty = 1) {
        if (!product || !product.productId) return;
        const items = getItems();
        const existing = items.find((i) => i.productId === product.productId);
        const addQty = Math.max(1, Math.floor(Number(qty) || 1));

        if (existing) {
            existing.qty += addQty;
        } else {
            items.push({
                productId: product.productId,
                name: product.name || "Produk",
                image:
                    product.thumbnail ||
                    (window.StoreAPI && StoreAPI.resolveImageUrl
                        ? StoreAPI.resolveImageUrl(product.image)
                        : product.image) ||
                    "",
                price: effectivePrice(product),
                originalPrice: Number(product.sellingPrice) || 0,
                stock: Number(product.stock) || 0,
                qty: addQty,
                checked: true,
            });
        }
        saveItems(items);
    }

    function updateQty(productId, qty) {
        const items = getItems();
        const item = items.find((i) => i.productId === productId);
        if (!item) return;
        item.qty = Math.max(1, Math.floor(Number(qty) || 1));
        saveItems(items);
    }

    function remove(productId) {
        saveItems(getItems().filter((i) => i.productId !== productId));
    }

    function removeMany(productIds) {
        const set = new Set(productIds);
        saveItems(getItems().filter((i) => !set.has(i.productId)));
    }

    function clear() {
        saveItems([]);
    }

    function setChecked(productId, checked) {
        const items = getItems();
        const item = items.find((i) => i.productId === productId);
        if (item) {
            item.checked = !!checked;
            saveItems(items);
        }
    }

    function setAllChecked(checked) {
        const items = getItems().map((i) => ({ ...i, checked: !!checked }));
        saveItems(items);
    }

    // ── Query ────────────────────────────────────────────────────────────────

    function getTotalQty() {
        return getItems().reduce((sum, i) => sum + (Number(i.qty) || 0), 0);
    }

    function getCheckedItems() {
        return getItems().filter((i) => i.checked !== false);
    }

    function getCheckedSubtotal() {
        return getCheckedItems().reduce(
            (sum, i) => sum + (Number(i.price) || 0) * (Number(i.qty) || 0),
            0
        );
    }

    function getCheckedRetailTotal() {
        return getCheckedItems().reduce((sum, i) => {
            const retail = Number(i.originalPrice) || Number(i.price) || 0;
            return sum + retail * (Number(i.qty) || 0);
        }, 0);
    }

    // ── Badge Topbar ─────────────────────────────────────────────────────────

    function refreshBadge() {
        const badge = document.querySelector(
            '[data-icon="shopping_cart"] span'
        );
        if (badge) {
            const count = getTotalQty();
            badge.textContent = String(count);
            badge.style.display = count > 0 ? "flex" : "none";
        }
    }

    // Topbar dimuat async oleh layout-loader: coba berkala sampai ketemu.
    let badgeAttempts = 0;
    const badgeTimer = setInterval(() => {
        refreshBadge();
        badgeAttempts += 1;
        if (badgeAttempts > 30) clearInterval(badgeTimer);
    }, 300);

    // ── Toast ────────────────────────────────────────────────────────────────

    function showToast(message) {
        let toast = document.querySelector("[data-cart-toast]");
        if (!toast) {
            toast = document.createElement("div");
            toast.setAttribute("data-cart-toast", "");
            toast.style.cssText =
                "position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(20px);" +
                "background:#37602c;color:#fff;padding:12px 24px;border-radius:12px;" +
                "font-size:14px;font-family:'Work Sans',sans-serif;z-index:9999;" +
                "opacity:0;transition:all .3s ease;box-shadow:0 8px 24px rgba(0,0,0,.2);" +
                "display:flex;align-items:center;gap:8px;pointer-events:none;";
            document.body.appendChild(toast);
        }
        toast.innerHTML =
            '<span class="material-symbols-outlined" style="font-size:18px;">check_circle</span>' +
            "<span>" + message + "</span>";
        requestAnimationFrame(() => {
            toast.style.opacity = "1";
            toast.style.transform = "translateX(-50%) translateY(0)";
        });
        clearTimeout(toast._hideTimer);
        toast._hideTimer = setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateX(-50%) translateY(20px)";
        }, 2200);
    }

    // ── Delegasi tombol Add to Cart ──────────────────────────────────────────

    const productCache = {};

    async function handleAddToCart(productId) {
        try {
            let product = productCache[productId];
            if (!product && window.StoreAPI) {
                product = await StoreAPI.getProductById(productId);
                productCache[productId] = product;
            }
            if (!product) {
                showToast("Produk tidak ditemukan.");
                return;
            }
            add(product, 1);
            showToast("Ditambahkan ke keranjang");
        } catch (err) {
            showToast("Gagal menambah produk. Periksa server backend.");
        }
    }

    document.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-add-to-cart]");
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        handleAddToCart(btn.dataset.addToCart);
    });

    document.addEventListener("DOMContentLoaded", refreshBadge);

    // ── Public API ───────────────────────────────────────────────────────────

    window.StoreCart = {
        getItems,
        add,
        updateQty,
        remove,
        removeMany,
        clear,
        setChecked,
        setAllChecked,
        getTotalQty,
        getCheckedItems,
        getCheckedSubtotal,
        getCheckedRetailTotal,
        effectivePrice,
        refreshBadge,
        showToast,
    };
})();
