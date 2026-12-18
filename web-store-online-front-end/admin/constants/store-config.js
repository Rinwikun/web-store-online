// constants/store-config.js
window.NAME_STORE_LOCAL = "WEB STORE ONLINE";

window.STORE_CONFIG = {
    appName: window.NAME_STORE_LOCAL
};

// Cek memori browser, default-nya kita buat "id" (Indonesia) atau "en" sesuai preferensimu
window.CURRENT_LANGUAGE = localStorage.getItem("web_store_online_lang") || "en";

// ── Nama Toko Global ──────────────────────────────────────────────────────────
// Terapkan nama toko ke semua global & teks UI yang sudah dirender.
// Dipanggil otomatis saat sinkronisasi backend, dan bisa dipanggil ulang
// dari halaman Pengaturan Toko setelah menyimpan nama baru.
window.applyStoreName = function (name) {
    if (!name || typeof name !== "string") return;
    const oldName = window.NAME_STORE_LOCAL;

    window.NAME_STORE_LOCAL = name;
    if (window.STORE_CONFIG) {
        window.STORE_CONFIG.appName = name;
    }

    // Helper rekursif untuk memperbarui semua teks yang mengandung nama toko lama
    const updateNestedStrings = (obj) => {
        if (!obj || typeof obj !== "object") return;
        Object.keys(obj).forEach((key) => {
            const val = obj[key];
            if (typeof val === "string") {
                if (oldName && val.indexOf(oldName) !== -1) {
                    obj[key] = val.split(oldName).join(name);
                }
            } else if (typeof val === "object" && val !== null) {
                updateNestedStrings(val);
            }
        });
    };

    // Perbarui teks UI_STRINGS dan LOCALIZATION_DATA
    if (window.UI_STRINGS) {
        updateNestedStrings(window.UI_STRINGS);
        window.UI_STRINGS.appName = name;
    }
    if (window.LOCALIZATION_DATA) {
        updateNestedStrings(window.LOCALIZATION_DATA);
        window.LOCALIZATION_DATA.appName = name;
    }

    // Perbarui document.title jika mengandung nama toko lama
    if (oldName && document.title && document.title.indexOf(oldName) !== -1) {
        document.title = document.title.split(oldName).join(name);
    }

    // Render ulang semua elemen [data-string] dengan teks terbaru
    if (typeof window.loadAllStrings === "function") {
        window.loadAllStrings();
    }
};

// Sinkronkan nama toko dari backend agar perubahan di Pengaturan Toko
// langsung berlaku global di semua halaman (tanpa edit file manual).
(function syncStoreNameFromBackend() {
    const apiOrigin = ["localhost", "127.0.0.1"].includes(window.location.hostname)
        ? `http://${window.location.hostname}:5000`
        : "";
    window.WSO_API_ORIGIN = apiOrigin || window.location.origin;
    fetch(`${apiOrigin}/api/admin/shop-settings`, {
        headers: { Accept: "application/json" }
    })
        .then((res) => (res.ok ? res.json() : null))
        .then((payload) => {
            const name = payload && payload.data && payload.data.shopName;
            if (name) window.applyStoreName(name);
        })
        .catch(() => {
            // Backend offline — gunakan nama lokal sebagai fallback
        });
})();
