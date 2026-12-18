// constants/string-loader.js

// Isi semua elemen [data-string] dengan teks dari UI_STRINGS.
// Diekspos secara global agar bisa dipanggil ulang (mis. setelah nama toko berubah).
window.loadAllStrings = function () {
    const strings = window.UI_STRINGS;

    if (!strings) {
        console.error("Gagal memuat teks: UI_STRINGS tidak ditemukan secara global.");
        return;
    }
    // Cari semua elemen HTML biasa yang memiliki atribut data-string
    document.querySelectorAll('[data-string]').forEach(element => {
        const path = element.getAttribute('data-string');

        // Membaca objek bertingkat (misal: "admin.sidebar.produk")
        const text = path.split('.').reduce((obj, key) => obj && obj[key], strings);

        if (text !== undefined && text !== null) {
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.setAttribute('placeholder', text);
            } else {
                element.innerText = text;
            }
        } else {
            console.warn(`Path teks tidak ditemukan: "${path}"`);
        }

    });
};

document.addEventListener("DOMContentLoaded", () => {
    // Jeda singkat agar tidak ditimpa oleh MutationObserver milik Tailwind CDN
    setTimeout(() => window.loadAllStrings(), 50);
});
