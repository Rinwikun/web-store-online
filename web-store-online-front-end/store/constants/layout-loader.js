/**
 * WEB STORE ONLINE Modern Front-End Framework - Layout & Component Loader
 * Architecture: Asynchronous Component-Driven UI Injector
 * Features: Lifecycle Safe, Strict Error Logging, Auto Tailwind Re-scan
 */
// user/constants/layout-loader.js
console.log("%c!!! SCRIPT LAYOUT-LOADER BERHASIL DIAKSES OLEH BROWSER !!!", "background: blue; color: white; font-size: 16px; padding: 10px;");

class LayoutLoader {
    constructor() {
        this.init();
    }

    init() {
        // Mencegah Race Condition: Pastikan DOM siap sebelum memindai komponen
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", () => this.execute());
        } else {
            this.execute();
        }
    }

    async execute() {
        const targets = document.querySelectorAll('[data-component]');
        
        // Diagnostik 1: Deteksi apakah penampung komponen ada di HTML
        if (targets.length === 0) {
            console.warn(
                "%c[LayoutLoader Warning]%c Tidak ada elemen dengan atribut 'data-component' yang ditemukan di halaman ini.",
                "color: #e6a23c; font-weight: bold;",
                "color: default;"
            );
            return;
        }

        // AMAN: Definisikan currentUrl di sini agar bisa diakses oleh loop di bawah tanpa error
        const currentUrl = window.location.href.split('#')[0].split('?')[0];

        console.log(`%c[LayoutLoader]%c Memproses ${targets.length} penampung komponen...`, "color: #37602c; font-weight: bold;", "color: default;");

        // Memproses komponen secara sekuensial untuk menjamin integritas DOM
        for (const element of targets) {
            const componentName = element.getAttribute('data-component');
            
            // Path relatif terhadap halaman: nested folder memakai ../components,
            // halaman di root toko (terms/privacy) memakai ./components.
            const pagePath = window.location.pathname.replace(/\\/g, "/");
            const inNestedFolder = /\/(home|account|login|payment|storage|cleaner|comfort|homeelectronics|kitchen|bathroom|shoppingcart|detail|checkout)\//.test(pagePath);
            const componentPath = `${inNestedFolder ? "../" : "./"}components/${componentName}.html`;

            try {
                // Eksekusi HTTP Request via Fetch API
                const response = await fetch(componentPath);

                // Diagnostik 2: Deteksi kegagalan HTTP (misal: 404 Not Found)
                if (!response.ok) {
                    throw new Error(`HTTP Status ${response.status} - File mungkin tidak ada di direktori.`);
                }

                const htmlContent = await response.text();

                // Validasi Konten: Cegah penyuntikan file kosong
                if (!htmlContent.trim()) {
                    throw new Error("File komponen ditemukan, tetapi isinya kosong (0 bytes).");
                }
                const tempContainer = document.createElement('div');
                tempContainer.innerHTML = htmlContent;

                // INTEGRASI DATA-PATH & DYNAMIC HIGHLIGHTING
                tempContainer.querySelectorAll('[data-path]').forEach(link => {
                    const pathKey = link.dataset.path;
                    const paths = window.PATH || (typeof PATH !== 'undefined' ? PATH : null);

                    // DIAGNOSTIK DATA-PATH: Validasi apakah routing map tersedia dan key-nya terdaftar
                    if (!paths) {
                        console.error(
                            `%c[Router Error]%c Gagal memproses %cdata-path="${pathKey}"%c pada komponen %c${componentName}%c.\n• Penyebab: File 'constants/path.js' belum dimuat atau objek 'window.PATH' tidak ditemukan secara global.`,
                            "color: #cf222e; font-weight: bold;", "color: default;",
                            "color: #cf222e; font-weight: bold;", "color: default;",
                            "color: #37602c; font-weight: bold;", "color: default;"
                        );
                        return;
                    }

                    if (!paths[pathKey]) {
                        console.error(
                            `%c[Router Error]%c Gagal memproses %cdata-path="${pathKey}"%c pada komponen %c${componentName}%c.\n• Penyebab: Key "${pathKey}" tidak terdaftar di dalam objek window.PATH pada file 'constants/path.js'. Periksa typo huruf besar/kecil!`,
                            "color: #cf222e; font-weight: bold;", "color: default;",
                            "color: #cf222e; font-weight: bold;", "color: default;",
                            "color: #37602c; font-weight: bold;", "color: default;"
                        );
                        return;
                    }
                    const targetRelativePath = paths[pathKey];
                    link.href = targetRelativePath;
                    if (link.id === 'title') {
                        return; 
                    }
                    // Jika lolos validasi, jalankan mapping url & highlighting
                    const cleanPathFilename = targetRelativePath.split('/').pop().split('#')[0].split('?')[0];
                    // Ambil nama file bersih dari URL Browser saat ini (misal: "admin.html")
                    const cleanCurrentFilename = currentUrl.split('/').pop();

                    // VALIDASI LOGIKAL: Jika nama file sama ATAU target relative path cocok dengan akhir URL browser
                    if (cleanPathFilename === cleanCurrentFilename || currentUrl.endsWith(targetRelativePath.replace(/^\.\.\//, ''))) {
                        
                        // Hapus class warna pasif bawaan (sesuaikan dengan class warna default di topbar kamu)
                        link.className = link.className.replace(/\btext-\[\#[a-fA-F0-9]{6}\]\b/g, '');
                        
                        // Suntikkan style aktif: teks berwarna hijau, border bawah tebal, padding-bottom, dan font semi-bold
                        link.classList.add('text-[#37602c]', 'border-b-2', 'border-[#37602c]', 'font-semibold', 'pb-1');
                        
                        console.log(`[LayoutLoader Highlight] Menandai navigasi aktif untuk key: ${pathKey}`);
                    }
                });
                // JALUR KUSTOMISASI: DYNAMIC BREADCRUMBS & TITLE
                // JALUR KUSTOMISASI: DYNAMIC BREADCRUMBS & TITLE VIA REPOSITORI ID
                // JALUR KUSTOMISASI: DYNAMIC BREADCRUMBS & TITLE VIA REPOSITORI ID DUA BAHASA
                if (componentName === 'pageheader') {
                    const pageId = element.getAttribute('data-page-id');
                    const sanitizedKey = pageId.toLowerCase().replace(/[\s\-_]/g, "");
                    
                    // Ambil data bahasa yang aktif secara real-time
                    const pageData = typeof window.getPageContentById === 'function' ? window.getPageContentById(pageId) : null;

                    if (!pageData) {
                        console.error(`[LayoutLoader Error] ID Halaman "${pageId}" tidak ditemukan pada repositori bahasa.`);
                    } else {
                        const homeBreadcrumbNode = tempContainer.querySelector('#breadcrumb-home');
                        const titleNode = tempContainer.querySelector('#header-title');
                        const descNode = tempContainer.querySelector('#header-desc');
                        const activeBreadcrumbNode = tempContainer.querySelector('#breadcrumb-active');
                        const bgImageNode = tempContainer.querySelector('#header-bg-image');
                        // 1. Suntikkan teks render awal (fallbacks) dari bahasa aktif saat ini
                        if (titleNode) titleNode.textContent = pageData.title;
                        if (descNode) descNode.textContent = pageData.desc;
                        if (activeBreadcrumbNode) activeBreadcrumbNode.textContent = pageData.breadcrumb;

                        // 2. Pasang data-string agar dikenali string-loader.js saat alih bahasa global dipicu
                        if (titleNode) titleNode.setAttribute('data-string', `user.page.${pageId.toLowerCase()}.title`);
                        if (descNode) descNode.setAttribute('data-string', `user.page.${pageId.toLowerCase()}.desc`);
                        if (activeBreadcrumbNode) activeBreadcrumbNode.setAttribute('data-string', `user.page.${pageId.toLowerCase()}.breadcrumb`);
                        if (bgImageNode && pageData.bg) {bgImageNode.src = pageData.bg};

                        // Hubungkan link Beranda secara otomatis dari router PATH
                        if (homeBreadcrumbNode && window.PATH && window.PATH.BLANK) {
                            homeBreadcrumbNode.href = window.PATH.BLANK;
                        }
                    }
                }

                // Transformasi DOM: Mengganti element penampung dengan komponen asli
                element.outerHTML = tempContainer.innerHTML;

                // PERSONALISASI TOPBAR: status login pelanggan & ikon akun
                if (componentName === 'topbar') {
                    this.personalizeTopbar();
                }

                console.log(
                    `%c[LayoutLoader Success]%c Komponen '%c${componentName}%c' berhasil disuntikkan dari: %c${componentPath}`,
                    "color: #37602c; font-weight: bold;",
                    "color: default;",
                    "color: #37602c; font-weight: bold;",
                    "color: default;",
                    "color: #42493e; font-style: italic;"
                );

            } catch (error) {
                // JALUR PANGGILAN ERROR: Menampilkan letak kegagalan secara visual di Console & UI
                this.reportError(element, componentName, componentPath, error.message);
            }
        }

        // Pemicu Sinkronisasi Tailwind: Memaksa CDN Tailwind untuk memindai ulang komponen baru
        this.triggerTailwindRefresh();

        // === KRITIS: Pastikan teks di komponen async (footer, topbar, pageheader) ter-load ===
        // Karena DOMContentLoaded + 50ms di string-loader.js dijalankan SEBELUM fetch async selesai,
        // kita panggil ulang loadAllStrings() SETELAH semua komponen di-inject.
        // Ini juga memperbaiki bug "footer kadang tidak muncul teksnya" karena race condition.
        if (typeof window.loadAllStrings === 'function') {
            setTimeout(() => {
                window.loadAllStrings();
                console.log(
                    "%c[LayoutLoader Post-Load]%c loadAllStrings() dipanggil ulang setelah semua komponen siap.",
                    "color: #37602c; font-weight: bold;",
                    "color: default;"
                );
            }, 30);
        }

        // === SAFETY NET: Pastikan elemen footer benar-benar terlihat (display block) ===
        // Mengatasi bug intermiten "footer log-nya berhasil tapi view tidak muncul"
        const footerEl = document.querySelector('footer');
        if (footerEl) {
            footerEl.style.display = 'block';
            footerEl.style.visibility = 'visible';
            // Pastikan tidak ada utility class tersembunyi yang tertinggal
            footerEl.classList.remove('hidden', 'invisible', 'opacity-0', 'pointer-events-none');
        }

        // Dispatch event global agar script inline di halaman bisa menunggu komponen siap
        // (Contoh: scroll handler yang butuh element header/nav dari topbar)
        document.dispatchEvent(new CustomEvent('layoutComponentsReady', { detail: { timestamp: Date.now() } }));
        console.log(
            "%c[LayoutLoader Ready]%c Event 'layoutComponentsReady' telah didispatch.",
            "color: #37602c; font-weight: bold;",
            "color: default;"
        );
    }

    reportError(element, name, path, errorMessage) {
        // 1. Log Error Masif ke Console Browser untuk Developer
        console.error(
            `%c[LayoutLoader Error]%c Gagal memuat komponen '%c${name}%c'\n%c• Jalur File: %c${path}\n%c• Penyebab: %c${errorMessage}`,
            "color: #cf222e; font-weight: bold;",
            "color: default;",
            "color: #cf222e; font-weight: bold;",
            "color: default;",
            "color: #42493e; font-weight: bold;",
            "color: #cf222e;",
            "color: #42493e; font-weight: bold;",
            "color: default;"
        );

        // 2. Tampilkan Fallback Visual di Layar agar UI tidak rusak diam-diam
        const errorPlaceholder = document.createElement('div');
        errorPlaceholder.style.cssText = "background: #ffebe9; color: #cf222e; border: 1px dashed #ffc1bd; padding: 12px; margin: 8px; font-family: monospace; font-size: 11px; border-radius: 8px;";
        errorPlaceholder.innerHTML = `<strong>[Layout Error]</strong> Gagal memuat komponen: <code>${name}.html</code>`;
        
        if (element.parentNode) {
            element.parentNode.replaceChild(errorPlaceholder, element);
        }
    }

    triggerTailwindRefresh() {
        // Memaksa MutationObserver Tailwind CDN memproses ulang utility classes baru yang masuk
        if (window.tailwind && typeof window.tailwind.config === 'object') {
            window.tailwind.config = { ...window.tailwind.config };
        }
    }

    personalizeTopbar() {
        const paths = window.PATH || {};

        // Ikon akun: belum login → arahkan ke halaman login/register
        const accountBtn = document.querySelector('[data-icon="account_circle"]');
        if (accountBtn) {
            accountBtn.onclick = () => {
                const session = window.StoreAPI && typeof StoreAPI.getCustomerSession === 'function'
                    ? StoreAPI.getCustomerSession()
                    : null;
                window.location.href = session ? paths.ACCOUNT : paths.LOGIN_REGISTER;
            };
        }

        // Tombol Login/Daftar: jika pelanggan sudah login, ganti jadi salam + logout
        if (!window.StoreAPI || typeof StoreAPI.getCustomerSession !== 'function') return;
        const session = StoreAPI.getCustomerSession();
        const loginBtn = document.getElementById('topbar-login-btn');
        const registerBtn = document.getElementById('topbar-register-btn');
        if (!loginBtn || !registerBtn) return;

        if (!session) return; // Tamu: biarkan tombol Login/Daftar asli

        const firstName = String(session.name || session.email || 'Pelanggan').split(' ')[0];
        loginBtn.textContent = `Halo, ${firstName}`;
        loginBtn.onclick = () => { window.location.href = paths.ACCOUNT; };
        registerBtn.textContent = 'Keluar';
        registerBtn.classList.remove('bg-primary', 'hover:bg-primary-container');
        registerBtn.classList.add('bg-error', 'hover:opacity-90');
        registerBtn.onclick = () => {
            StoreAPI.clearCustomerSession();
            window.location.href = paths.LOGIN_REGISTER;
        };
    }
}

// Inisialisasi Instance Framework secara Instan
new LayoutLoader();