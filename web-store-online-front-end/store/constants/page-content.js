// user/constants/page-content.js

window.getPageContentById = function(pageId) {
    // 1. Log Inisialisasi Diagnostik Operasi
    console.group(`%c[Diagnostic Engine] Mengevaluasi ID Halaman: "${pageId}"`, "color: #37602c; font-weight: bold; font-size: 12px;");
    console.log("[Diagnostic] Bahasa Aktif (window.CURRENT_LANGUAGE):", window.CURRENT_LANGUAGE);
    
    const strings = window.UI_STRINGS;
    
    // 2. Validasi Keberadaan Objek Root UI_STRINGS & Sub-objek User
    if (!strings || !strings.user) {
        console.error(
            `%c[Language Error]%c Operasi dihentikan untuk ID: "${pageId}".\n` +
            `• Penyebab : Objek 'window.UI_STRINGS' atau 'window.UI_STRINGS.user' tidak terdefinisi (undefined).\n` +
            `• Analisis : File skrip 'id.js' atau 'en.js' gagal dimuat sepenuhnya sebelum skrip ini dieksekusi.\n` +
            `• Solusi   : Periksa urutan tag <script> pada file HTML. Pastikan file lokalisasi berada di atas page-content.js dengan path yang valid (../constants/).`,
            "color: #cf222e; font-weight: bold;", "color: default;"
        );
        console.groupEnd();
        return null;
    }

    // 3. Validasi Keberadaan Sub-objek Konten Halaman (page)
    if (!strings.user.page) {
        console.error(
            `%c[Structure Error]%c Struktur data tidak mematuhi standar enkapsulasi.\n` +
            `• Gejala   : 'window.UI_STRINGS.user' ditemukan, namun properti 'page' kosong atau tidak ada.\n` +
            `• Analisis : Komponen repositori bahasa Anda kemungkinan besar salah meletakkan posisi kurung kurawal pembuka/penutup, atau objek 'page' ditulis di luar lingkup objek 'user'.\n` +
            `• Isi Data Saat Ini :`, "color: #cf222e; font-weight: bold;", "color: default;"
        );
        console.dir(strings.user);
        console.groupEnd();
        return null;
    }
    
    // 4. Proses Normalisasi Kunci Pencarian (Lookup Key Lifecycle)
    const rawLowerKey = pageId.toLowerCase();
    const sanitizedKey = rawLowerKey.replace(/[\s\-_]/g, "");
    
    console.log(`[Lifecycle] Input Asli: "${pageId}" -> Lowercase: "${rawLowerKey}" -> Sanitized Regex: "${sanitizedKey}"`);
    
    // 5. Eksekusi Resolusi Pencarian Objek
    const exactMatch = strings.user.page[sanitizedKey];
    
    // Jika data ditemukan, tutup log grup dan kembalikan objek data secara normal
    if (exactMatch) {
        console.log(`%c[Success]%c Kunci "${sanitizedKey}" berhasil ditemukan pada repositori bahasa.`, "color: #37602c; font-weight: bold;", "color: default;");
        console.groupEnd();
        return exactMatch;
    }
    
    // 6. PIPELINE DIAGNOSTIK KEGAGALAN (Failsafe Diagnostic Deep Dive)
    // Ekstrak seluruh daftar kunci yang sebenarnya tersedia di dalam objek memory 'user.page'
    const availableKeys = Object.keys(strings.user.page);
    
    console.error(
        `%c[Lookup Failure]%c Prosedur LayoutLoader gagal memetakan ID Halaman ke repositori bahasa.\n` +
        `• Kunci Yang Dicari   : "${sanitizedKey}" (Hasil konversi dari atribut data-page-id="${pageId}")\n` +
        `• Status Di Memori    : UNDEFINED (Tidak terdaftar)\n` +
        `• Total Kunci Tersedia: ${availableKeys.length} sub-objek terdeteksi.\n\n` +
        `Berikut adalah matriks data yang tersedia secara nyata di dalam window.UI_STRINGS.user.page:`,
        "color: #cf222e; font-weight: bold;", "color: default;"
    );
    
    // Tampilkan visualisasi tabel objek secara mendalam untuk inspeksi visual instan
    console.table(strings.user.page);
    
    // Analisis Heuristik: Periksa apakah ada indikasi kesalahan ketik atau ketidakcocokan nama
    console.group(`%c[Analisis Komparatif Kunci Objek]`, "color: #b8860b; font-weight: bold;");
    
    let pointerMatchFound = false;
    
    availableKeys.forEach(keyInMemory => {
        const normalizedMemoryKey = keyInMemory.toLowerCase().replace(/[\s\-_]/g, "");
        
        // Skenario A: Deteksi jika ada kecocokan parsial (misal mencari 'homeelectronics' tapi di memori tertulis 'electronics')
        if (sanitizedKey.includes(normalizedMemoryKey) || normalizedMemoryKey.includes(sanitizedKey)) {
            console.warn(
                `%c[Indikasi Misalignment]%c\n` +
                `• Kunci di HTML      : "${sanitizedKey}" (data-page-id="${pageId}")\n` +
                `• Kunci di File JS    : "${keyInMemory}"\n` +
                `• Kesimpulan Analisis : Terjadi perbedaan penamaan kata. Sistem mendeteksi kemiripan string. JavaScript menganggap kedua kata ini berbeda total walaupun artinya sama bagi manusia.`,
                "color: #b8860b; font-weight: bold;", "color: default;"
            );
            pointerMatchFound = true;
        }
    });
    
    if (!pointerMatchFound) {
        console.warn(
            `%c[Analisis]%c Kunci "${sanitizedKey}" benar-benar berbeda dari seluruh daftar repositori bahasa yang terdaftar: [${availableKeys.join(", ")}]. Periksa apakah Anda sudah mendaftarkan kategori baru ini di id.js dan en.js.`,
            "color: #b8860b; font-weight: bold;", "color: default;"
        );
    }
    
    console.groupEnd(); // Akhir Analisis Komparatif
    console.groupEnd(); // Akhir Diagnostik Engine Utama
    
    return null;
};