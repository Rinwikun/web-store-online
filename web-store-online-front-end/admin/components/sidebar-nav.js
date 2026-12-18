// components/sidebar-nav.js
/**
 * Shared Admin Navigation Items Component
 * Mengelola dan me-render item navigasi sidebar untuk semua halaman admin.
 * Fitur:
 * - Render otomatis item navigasi lengkap (Dashboard, Produk, Pesanan, Kategori, Pelanggan, Pengaturan Toko, Master Data, Admin Settings)
 * - Auto-detect halaman aktif berdasarkan URL atau atribut data-active-nav
 * - Integrasi otomatis dengan window.PATH untuk URL resolusi
 * - Integrasi otomatis dengan string-loader (data-string) untuk multi-bahasa (ID & EN)
 * - Bisa dipanggil manual via window.renderSidebarNav(activeKey, container)
 */

(function () {
    "use strict";

    // Definisi lengkap semua item navigasi sidebar admin
    const NAV_ITEMS = [
        {
            id: "nav-dashboard",
            pathKey: "DASHBOARD",
            icon: "dashboard",
            stringKey: "admin.sidebar.overview",
            defaultLabel: "Dashboard Overview",
            defaultPath: "../admin/admin.html"
        },
        {
            id: "nav-product",
            pathKey: "PRODUCT",
            icon: "inventory",
            stringKey: "admin.sidebar.produk",
            defaultLabel: "Manajemen Produk",
            defaultPath: "../productmanagement/manajemenproduk.html"
        },
        {
            id: "nav-order",
            pathKey: "ORDER",
            icon: "shopping_cart",
            stringKey: "admin.sidebar.pesanan",
            defaultLabel: "Daftar Pesanan",
            defaultPath: "../listorder/order.html"
        },
        {
            id: "nav-category",
            pathKey: "CATEGORY",
            icon: "category",
            stringKey: "admin.sidebar.kategori",
            defaultLabel: "Kategori Perabotan",
            defaultPath: "../category/kategori.html"
        },
        {
            id: "nav-user",
            pathKey: "USER",
            icon: "group",
            stringKey: "admin.sidebar.userList",
            defaultLabel: "Daftar Pelanggan",
            defaultPath: "../userlist/userlist.html"
        },
        {
            id: "nav-shop-settings",
            pathKey: "SETTINGS",
            icon: "settings",
            stringKey: "admin.sidebar.pengaturan",
            defaultLabel: "Pengaturan Toko",
            defaultPath: "../shopsettings/settingsstore.html"
        },
        {
            type: "divider"
        },
        {
            id: "nav-master-data",
            pathKey: "MASTER_DATA",
            icon: "dataset",
            stringKey: "admin.sidebar.masterdata",
            defaultLabel: "Master Data",
            defaultPath: "../masterdata/masterdata.html"
        },
        {
            id: "nav-admin-settings",
            pathKey: "ADMIN_SETTINGS",
            icon: "admin_panel_settings",
            stringKey: "admin.sidebar.adminsettings",
            defaultLabel: "Admin Settings",
            defaultPath: "../adminsettings/adminsettings.html"
        }
    ];

    const ACTIVE_CLASS = "flex items-center gap-3 px-4 py-3 bg-primary-container text-on-primary-container rounded-xl font-bold transition-transform active:translate-x-1";
    const PASSIVE_CLASS = "flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-variant rounded-xl transition-all duration-200";

    function getLabel(stringKey, defaultLabel) {
        if (window.UI_STRINGS && stringKey) {
            const val = stringKey.split(".").reduce((acc, part) => acc && acc[part], window.UI_STRINGS);
            if (val) return val;
        }
        return defaultLabel;
    }

    function detectActivePathKey() {
        const path = window.location.pathname.replace(/\\/g, "/").toLowerCase();
        
        // Cek halaman spesifik dari url pathname
        if (path.includes("/admin/admin.html") || (path.endsWith("/admin/") || path.endsWith("/admin"))) {
            return "DASHBOARD";
        }
        if (path.includes("productmanagement") || path.includes("manajemenproduk")) {
            return "PRODUCT";
        }
        if (path.includes("listorder") || path.includes("order.html")) {
            return "ORDER";
        }
        if (path.includes("category") || path.includes("kategori")) {
            return "CATEGORY";
        }
        if (path.includes("userlist")) {
            return "USER";
        }
        if (path.includes("shopsettings") || path.includes("settingsstore")) {
            return "SETTINGS";
        }
        if (path.includes("masterdata")) {
            return "MASTER_DATA";
        }
        if (path.includes("adminsettings")) {
            return "ADMIN_SETTINGS";
        }

        // Cek nama file saat ini dengan window.PATH jika ada
        if (window.PATH) {
            const currentFilename = path.split("/").pop().split("#")[0].split("?")[0];
            for (const key of Object.keys(window.PATH)) {
                const targetFilename = (window.PATH[key] || "").split("/").pop().toLowerCase();
                if (targetFilename && targetFilename === currentFilename) {
                    if (key === "MASTERP_DATA") return "MASTER_DATA";
                    return key;
                }
            }
        }

        return null;
    }

    function resolveHref(pathKey, defaultPath) {
        if (window.PATH && window.PATH[pathKey]) {
            return window.PATH[pathKey];
        }
        return defaultPath;
    }

    function renderSidebarNav(explicitActiveKey, targetContainer) {
        const container = targetContainer || 
            document.querySelector("[data-sidebar-nav]") || 
            document.getElementById("sidebar-nav") || 
            document.querySelector("aside nav");

        if (!container) return;

        const activeKey = explicitActiveKey || 
            container.getAttribute("data-active-nav") || 
            detectActivePathKey();

        const html = NAV_ITEMS.map((item) => {
            if (item.type === "divider") {
                return '<div class="pt-4 mt-4 border-t border-outline-variant"></div>';
            }

            const isActive = activeKey === item.pathKey;
            const href = resolveHref(item.pathKey, item.defaultPath);
            const label = getLabel(item.stringKey, item.defaultLabel);
            const classes = isActive ? ACTIVE_CLASS : PASSIVE_CLASS;

            return `
            <a class="${classes}"
                href="${href}"
                data-path="${item.pathKey}"
                id="${item.id}">
                <span class="material-symbols-outlined">${item.icon}</span>
                <span class="font-label-md text-label-md" data-string="${item.stringKey}">${label}</span>
            </a>`.trim();
        }).join("\n");

        container.innerHTML = html;

        // Pasang listener klik agar resolusi window.PATH selalu up-to-date
        container.querySelectorAll("[data-path]").forEach((link) => {
            const key = link.dataset.path;
            if (window.PATH && window.PATH[key]) {
                link.href = window.PATH[key];
            }
            link.addEventListener("click", () => {
                if (window.PATH && window.PATH[key]) {
                    link.href = window.PATH[key];
                }
            });
        });

        // Sinkronisasi dengan string-loader jika sudah ada
        if (typeof window.loadAllStrings === "function") {
            window.loadAllStrings();
        }
    }

    // Expose secara global
    window.NAV_ITEMS = NAV_ITEMS;
    window.renderSidebarNav = renderSidebarNav;

    // Otomatis render saat DOM siap
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => renderSidebarNav());
    } else {
        renderSidebarNav();
    }
})();
