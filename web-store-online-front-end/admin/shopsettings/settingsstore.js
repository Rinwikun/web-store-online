import { ShopService } from "../services/shop-service.js";

// ── Nav path resolution ───────────────────────────────────────────────────────
document.querySelectorAll("[data-path]").forEach((link) => {
    const key = link.dataset.path;
    if (window.PATH?.[key]) link.href = window.PATH[key];
});

// ── DOM refs ──────────────────────────────────────────────────────────────────
const form           = document.querySelector("form");
const shopNameInput  = document.getElementById("shop_name");
const waNumberInput  = document.getElementById("wa_number");
const addressInput   = document.getElementById("address");
const bankSelect     = document.getElementById("bank_name");
const accountNumber  = document.getElementById("account_number");
const accountHolder  = document.getElementById("account_holder");
const previewText    = document.getElementById("preview_text");
const submitBtn      = document.querySelector('button[type="submit"]');
const cancelBtn      = document.getElementById("cancel-btn");
const toggleActiveBtn = document.getElementById("toggle-active-btn");

// Snapshot pengaturan terakhir yang dimuat dari server (untuk tombol Batal)
let loadedSettings = null;

// ── Popup (pengganti alert) ───────────────────────────────────────────────────

function showPopup(message, { title = "Pengaturan Toko", type = "error" } = {}) {
    const existing = document.getElementById("settings-popup");
    if (existing) existing.remove();

    const isError = type === "error";
    const icon = isError ? "error" : "check_circle";
    const iconColor = isError ? "text-error" : "text-primary";

    const overlay = document.createElement("div");
    overlay.id = "settings-popup";
    overlay.className =
        "fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4";
    overlay.innerHTML = `
        <div class="bg-surface rounded-xl shadow-2xl max-w-sm w-full p-6 flex flex-col items-center text-center gap-3">
            <span class="material-symbols-outlined text-[48px] ${iconColor}">${icon}</span>
            <h3 class="font-headline-md text-headline-md text-on-surface"></h3>
            <p class="font-body-md text-body-md text-on-surface-variant"></p>
            <button type="button" data-popup-close
                class="mt-2 px-8 py-2 rounded-full bg-primary text-on-primary font-label-md hover:opacity-90 active:scale-95 transition-all">
                Mengerti
            </button>
        </div>`;
    // Isi teks lewat textContent agar tidak diparse sebagai markup
    overlay.querySelector("h3").textContent = title;
    overlay.querySelector("p").textContent = message;
    document.body.appendChild(overlay);

    const close = () => overlay.remove();
    overlay.querySelector("[data-popup-close]").addEventListener("click", close);
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) close();
    });
    document.addEventListener("keydown", function onEsc(e) {
        if (e.key === "Escape") {
            close();
            document.removeEventListener("keydown", onEsc);
        }
    });
}

// ── Load settings ─────────────────────────────────────────────────────────────

function fillForm(settings) {
    shopNameInput.value   = settings.shopName || "";
    waNumberInput.value   = settings.waNumber || "";
    addressInput.value    = settings.address || "";
    bankSelect.value      = settings.bankName || "";
    accountNumber.value   = settings.accountNumber || "";
    accountHolder.value   = settings.accountHolder || "";
    updatePreview();
}

async function loadSettings() {
    try {
        const settings = await ShopService.get();
        loadedSettings = settings;
        fillForm(settings);

        // Jika toko sedang dinonaktifkan, tampilkan status di danger zone
        if (settings.isActive === false) {
            toggleActiveBtn.dataset.inactive = "true";
            toggleActiveBtn.textContent = "Aktifkan Toko";
            toggleActiveBtn.classList.remove("border-error", "text-error", "hover:bg-error");
            toggleActiveBtn.classList.add("border-primary", "text-primary", "hover:bg-primary");
        }
    } catch (err) {
        console.warn("Gagal memuat pengaturan toko:", err.message);
        showPopup(
            "Gagal memuat pengaturan dari server. Pastikan backend berjalan di http://localhost:5000. Detail: " +
                err.message,
            { title: "Gagal Memuat" }
        );
    }
}

// ── Preview update ────────────────────────────────────────────────────────────

function updatePreview() {
    const bank   = bankSelect.options[bankSelect.selectedIndex]?.text || "";
    const number = accountNumber.value || ".... .... ..";
    const holder = accountHolder.value || "Nama Pemilik";

    if (bankSelect.value) {
        // Bangun lewat DOM agar input pengguna tidak diparse sebagai markup
        previewText.textContent = "";
        const strong = document.createElement("span");
        strong.className = "font-bold";
        strong.textContent = bank;
        previewText.appendChild(strong);
        previewText.append(` — ${number} a/n ${holder}`);
    } else {
        previewText.textContent = "Harap isi data di atas";
    }
}

bankSelect.addEventListener("change", updatePreview);
accountNumber.addEventListener("input", updatePreview);
accountHolder.addEventListener("input", updatePreview);

// ── Form submit ───────────────────────────────────────────────────────────────

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const originalContent = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="material-symbols-outlined animate-spin mr-2 align-middle">sync</span> Menyimpan...`;

    try {
        const payload = {
            shopName:      shopNameInput.value.trim(),
            waNumber:      waNumberInput.value.trim(),
            address:       addressInput.value.trim(),
            bankName:      bankSelect.value,
            accountNumber: accountNumber.value.trim(),
            accountHolder: accountHolder.value.trim(),
        };
        const res = await ShopService.update(payload);
        const settings = res.data || payload;
        loadedSettings = Object.assign({}, loadedSettings, settings);

        // Terapkan nama toko baru secara global tanpa perlu reload
        if (typeof window.applyStoreName === "function" && settings.shopName) {
            window.applyStoreName(settings.shopName);
        }

        submitBtn.innerHTML = `<span class="material-symbols-outlined mr-2 align-middle">check_circle</span> Berhasil Disimpan`;
        submitBtn.classList.replace("bg-primary", "bg-tertiary");

        setTimeout(() => {
            submitBtn.innerHTML = originalContent;
            submitBtn.classList.replace("bg-tertiary", "bg-primary");
            submitBtn.disabled = false;
        }, 2000);
    } catch (err) {
        showPopup("Gagal menyimpan pengaturan: " + err.message, { title: "Gagal Menyimpan" });
        submitBtn.innerHTML = originalContent;
        submitBtn.disabled = false;
    }
});

// ── Cancel: kembalikan form ke kondisi terakhir dari server ──────────────────

cancelBtn.addEventListener("click", () => {
    if (loadedSettings) fillForm(loadedSettings);
    form.reset && bankSelect.dispatchEvent(new Event("change"));
});

// ── Danger zone: nonaktifkan / aktifkan toko ─────────────────────────────────

toggleActiveBtn.addEventListener("click", async () => {
    const isInactive = toggleActiveBtn.dataset.inactive === "true";
    const targetState = isInactive; // inactive → aktifkan (true), aktif → nonaktifkan (false)

    if (!isInactive) {
        const confirmed = window.confirm(
            "Yakin ingin menonaktifkan toko? Pelanggan tetap bisa melihat katalog, namun status toko akan ditandai tidak aktif."
        );
        if (!confirmed) return;
    }

    try {
        const res = await ShopService.update({ isActive: targetState });
        const settings = res.data || {};
        loadedSettings = Object.assign({}, loadedSettings, settings);

        if (settings.isActive === false) {
            toggleActiveBtn.dataset.inactive = "true";
            toggleActiveBtn.textContent = "Aktifkan Toko";
            toggleActiveBtn.classList.remove("border-error", "text-error", "hover:bg-error");
            toggleActiveBtn.classList.add("border-primary", "text-primary", "hover:bg-primary");
            showPopup("Toko berhasil dinonaktifkan.", { title: "Toko Nonaktif", type: "success" });
        } else {
            toggleActiveBtn.dataset.inactive = "false";
            const strings = window.UI_STRINGS;
            toggleActiveBtn.textContent =
                (strings && strings.admin && strings.admin.pengaturan && strings.admin.pengaturan.bnonaktifkantoko) ||
                "Nonaktifkan Toko";
            toggleActiveBtn.classList.add("border-error", "text-error", "hover:bg-error");
            toggleActiveBtn.classList.remove("border-primary", "text-primary", "hover:bg-primary");
            showPopup("Toko berhasil diaktifkan kembali.", { title: "Toko Aktif", type: "success" });
        }
    } catch (err) {
        showPopup("Gagal mengubah status toko: " + err.message, { title: "Gagal" });
    }
});

// ── Bootstrap ─────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", loadSettings);
