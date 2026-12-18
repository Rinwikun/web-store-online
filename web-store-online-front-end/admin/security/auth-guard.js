/**
 * admin/security/auth-guard.js
 * Penjaga sesi admin: dipasang di <head> setiap halaman backoffice.
 * Jika tidak ada data admin yang tersimpan (localStorage/sessionStorage),
 * pengguna langsung diarahkan kembali ke halaman login.
 *
 * Dipasang SEBELUM script lain agar redirect terjadi secepat mungkin
 * dan konten backoffice tidak sempat dirender untuk pengguna tanpa sesi.
 */
(function () {
    "use strict";

    function getStoredAdmin() {
        const raw = localStorage.getItem("adminData") || sessionStorage.getItem("adminData");
        if (!raw) return null;
        try {
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === "object" ? parsed : null;
        } catch (e) {
            return null;
        }
    }

    if (!getStoredAdmin()) {
        // Jangan redirect jika memang sedang berada di halaman login (/login.html)
        const path = window.location.pathname || "";
        if (path.indexOf("login.html") === -1) {
            window.location.replace("../login.html");
        }
    }
})();
