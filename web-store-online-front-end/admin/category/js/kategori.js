import { CategoryService } from "../../services/category-service.js";
import { showToast } from "../../utils/ui-helpers.js";
import { eventBus } from "../../core/event-bus.js";
import { EVENTS } from "../../core/events.js";
import autoRefreshManager from "../../utils/auto-refresh.js";

// ── Nav path resolution ───────────────────────────────────────────────────────
document.querySelectorAll("[data-path]").forEach((link) => {
    const key = link.dataset.path;
    if (window.PATH?.[key]) link.href = window.PATH[key];
});

// ── State ─────────────────────────────────────────────────────────────────────
let _allCategories = [];
let _editingId     = null;   // categoryId being edited, or null for create

// ── DOM refs ──────────────────────────────────────────────────────────────────
const tbody          = document.getElementById("categoryTableBody");
const searchInput    = document.getElementById("searchInput");
const statusFilter   = document.getElementById("statusFilter");
const refreshBtn     = document.getElementById("refreshBtn");

const modal          = document.getElementById("categoryModal");
const modalTitle     = document.getElementById("modalTitle");
const categoryForm   = document.getElementById("categoryForm");
const nameInput      = document.getElementById("nameInput");
const descInput      = document.getElementById("descInput");
const statusInput    = document.getElementById("statusInput");
const iconInput      = document.getElementById("iconInput");
const iconSymbol     = document.getElementById("iconPreviewSymbol");
const formError      = document.getElementById("formError");
const submitBtn      = document.getElementById("submitBtn");
const closeModalBtn  = document.getElementById("closeModalBtn");
const cancelBtn      = document.getElementById("cancelBtn");
const addBtn         = document.getElementById("addCategoryBtn");

const deleteDialog   = document.getElementById("deleteDialog");
const deleteDialogName = document.getElementById("deleteDialogName");
const deleteConfirmBtn = document.getElementById("deleteConfirmBtn");
const deleteCancelBtn  = document.getElementById("deleteCancelBtn");
let   _pendingDeleteId = null;

// Filter schema (atribut filter dinamis)
const filterSchemaRows   = document.getElementById("filterSchemaRows");
const addFilterRowBtn    = document.getElementById("addFilterRowBtn");

// Promo banner
const promoEnabledInput     = document.getElementById("promoEnabledInput");
const promoBannerFields     = document.getElementById("promoBannerFields");
const promoTitleInput       = document.getElementById("promoTitleInput");
const promoHeadlineInput    = document.getElementById("promoHeadlineInput");
const promoButtonLabelInput = document.getElementById("promoButtonLabelInput");
const promoButtonLinkInput  = document.getElementById("promoButtonLinkInput");

// ── Load & render ─────────────────────────────────────────────────────────────

async function loadCategories() {
    setTableLoading(true);
    try {
        _allCategories = await CategoryService.getAll();
        renderTable();
        renderStats();
    } catch (err) {
        setTableError(err.message || "Gagal memuat kategori.");
    } finally {
        setTableLoading(false);
    }
}

function renderTable() {
    const q      = searchInput.value.toLowerCase().trim();
    const status = statusFilter.value;

    const filtered = _allCategories.filter((c) => {
        const matchQ = !q || c.name.toLowerCase().includes(q) || c.categoryId.toLowerCase().includes(q);
        const matchS = !status || c.status === status;
        return matchQ && matchS;
    });

    const infoEl    = document.getElementById("tableInfo");
    const emptyEl   = document.getElementById("tableEmpty");

    if (!filtered.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-14 text-on-surface-variant text-sm">
                    <span class="material-symbols-outlined text-4xl block mb-2 opacity-40">category</span>
                    ${q || status ? "Tidak ada hasil untuk filter ini." : "Belum ada kategori. Klik Tambah Kategori untuk mulai."}
                </td>
            </tr>`;
        infoEl.textContent = "0 kategori";
        emptyEl.classList.remove("hidden");
        return;
    }

    emptyEl.classList.add("hidden");
    infoEl.textContent = `${filtered.length} kategori`;

    tbody.innerHTML = filtered.map((cat) => {
        const isActive = cat.status === "ACTIVE";
        return `
        <tr class="hover:bg-surface-container-low/60 transition-colors" data-id="${escHtml(cat.categoryId)}">
            <td class="px-5 py-3">
                <div class="w-10 h-10 rounded-xl bg-primary-container/20 flex items-center justify-center text-primary">
                    <span class="material-symbols-outlined text-[20px]">${escHtml(cat.icon || "category")}</span>
                </div>
            </td>
            <td class="px-5 py-3 font-medium text-on-surface text-sm">${escHtml(cat.name)}</td>
            <td class="px-5 py-3 text-xs text-on-surface-variant font-mono">${escHtml(cat.categoryId)}</td>
            <td class="px-5 py-3 text-sm text-on-surface-variant max-w-xs truncate">${escHtml(cat.description || "—")}</td>
            <td class="px-5 py-3 text-sm text-on-surface text-center font-bold">${cat.productCount ?? 0}</td>
            <td class="px-5 py-3 text-center">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide
                    ${isActive
                        ? "bg-primary-container/30 text-primary"
                        : "bg-surface-container-highest text-on-surface-variant"}">
                    ${isActive ? "Aktif" : "Nonaktif"}
                </span>
            </td>
            <td class="px-5 py-3 text-right">
                <div class="flex items-center justify-end gap-1">
                    <button type="button" data-action="edit" data-id="${escHtml(cat.categoryId)}"
                        class="p-2 rounded-lg hover:bg-primary-container/20 text-on-surface-variant hover:text-primary transition-colors" title="Edit">
                        <span class="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button type="button" data-action="delete" data-id="${escHtml(cat.categoryId)}" data-name="${escHtml(cat.name)}"
                        class="p-2 rounded-lg hover:bg-error-container/20 text-on-surface-variant hover:text-error transition-colors" title="Hapus">
                        <span class="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                </div>
            </td>
        </tr>`;
    }).join("");
}

function renderStats() {
    const total    = _allCategories.length;
    const active   = _allCategories.filter((c) => c.status === "ACTIVE").length;
    const products = _allCategories.reduce((s, c) => s + (c.productCount ?? 0), 0);
    const top      = [..._allCategories].sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0))[0];

    document.getElementById("statTotal").textContent        = total;
    document.getElementById("statActiveHint").textContent   = active < total ? `${active} aktif` : "semua aktif";
    document.getElementById("statProducts").textContent     = products;
    document.getElementById("statTop").textContent          = top?.name ?? "—";
}

// ── Table loading states ──────────────────────────────────────────────────────

function setTableLoading(on) {
    if (on) {
        tbody.innerHTML = `
            <tr><td colspan="7" class="text-center py-16 text-on-surface-variant text-sm">
                <span class="material-symbols-outlined animate-spin text-primary text-3xl block mb-2">refresh</span>
                Memuat data...
            </td></tr>`;
    }
}

function setTableError(message) {
    tbody.innerHTML = `
        <tr><td colspan="7" class="text-center py-16">
            <span class="material-symbols-outlined text-error text-4xl block mb-2">error</span>
            <p class="text-sm font-bold text-on-surface mb-1">Gagal memuat data</p>
            <p class="text-xs text-on-surface-variant">${escHtml(message)}</p>
        </td></tr>`;
}

// ── Filter Schema rows (dinamis) ──────────────────────────────────────────────

// ── Filter Schema rows (dinamis) ──────────────────────────────────────────────

const PRESET_SCHEMAS = {
    bahan: {
        key: "Bahan",
        label: "Bahan / Material",
        options: ["Stainless Steel 304", "Besi Anti Karat", "Plastik Premium", "Kayu Alami", "Kain Suede", "Kaca Borosilikat"]
    },
    keamanan: {
        key: "Material Keamanan",
        label: "Material Keamanan",
        options: ["BPA-Free", "Food Grade", "Anti-Karat", "Anti-Jamur", "Non-Toxic"]
    },
    kapasitas: {
        key: "Kapasitas",
        label: "Kapasitas / Ukuran",
        options: ["Kecil (< 10L)", "Sedang (10 - 30L)", "Besar (> 50L)", "Single Size", "Queen / King Size"]
    },
    tipe: {
        key: "Tipe Produk",
        label: "Tipe Produk",
        options: ["Organizer & Rak", "Wadah & Kontainer", "Peralatan Utama", "Alat Kebersihan", "Elektronik"]
    },
    brand: {
        key: "brand",
        label: "Brand / Merek Utama",
        options: ["IKEA", "Philips", "Panasonic", "Maspion", "Miyako", "Cosmos", "King Koil", "Lock&Lock"]
    }
};

/** Tambah satu baris input atribut filter ke dalam modal. */
function addFilterRow(entry = { key: "", label: "", options: [] }) {
    const row = document.createElement("div");
    row.className = "flex items-start gap-2.5 bg-surface p-3.5 rounded-xl border border-outline-variant/60 shadow-sm transition-all hover:border-primary/40";
    const opts = Array.isArray(entry.options) ? entry.options.join(", ") : String(entry.options || "");
    
    row.innerHTML = `
        <div class="flex-1 space-y-2">
            <div class="grid grid-cols-2 gap-2">
                <div>
                    <label class="block text-[11px] font-bold text-on-surface-variant uppercase mb-1">Kode Filter / Atribut</label>
                    <input type="text" data-field="key" placeholder="cth: Bahan, brand, Kapasitas" maxlength="50" value="${escHtml(entry.key)}"
                        class="w-full px-3 py-1.5 text-xs rounded-lg bg-surface-container-low border border-outline-variant outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono" />
                </div>
                <div>
                    <label class="block text-[11px] font-bold text-on-surface-variant uppercase mb-1">Label Tampilan</label>
                    <input type="text" data-field="label" placeholder="cth: Bahan / Material" maxlength="80" value="${escHtml(entry.label)}"
                        class="w-full px-3 py-1.5 text-xs rounded-lg bg-surface-container-low border border-outline-variant outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-medium" />
                </div>
            </div>
            <div>
                <label class="block text-[11px] font-bold text-on-surface-variant uppercase mb-1">Daftar Pilihan Checkbox (Pisahkan koma)</label>
                <input type="text" data-field="options" placeholder="cth: Stainless Steel, Kayu Alami, Besi Anti Karat..."
                    value="${escHtml(opts)}"
                    class="w-full px-3 py-1.5 text-xs rounded-lg bg-surface-container-low border border-outline-variant outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
            </div>
        </div>
        <button type="button" data-action="remove-filter-row"
            class="p-1.5 mt-4 rounded-lg hover:bg-error-container text-on-surface-variant hover:text-error transition-colors" title="Hapus atribut">
            <span class="material-symbols-outlined text-[20px]">delete</span>
        </button>
    `;
    filterSchemaRows.appendChild(row);
}

/** Kosongkan semua baris atribut filter di modal. */
function clearFilterRows() {
    filterSchemaRows.innerHTML = "";
}

/** Kumpulkan isi semua baris atribut filter jadi array filterSchema. */
function collectFilterSchema() {
    return Array.from(filterSchemaRows.children)
        .map((row) => {
            const keyEl = row.querySelector('[data-field="key"]');
            const labelEl = row.querySelector('[data-field="label"]');
            const optsEl = row.querySelector('[data-field="options"]');
            if (!keyEl || !labelEl || !optsEl) return null;

            const key = keyEl.value.trim();
            const label = labelEl.value.trim();
            const options = optsEl.value
                .split(",")
                .map((o) => o.trim())
                .filter(Boolean);
            return { key, label, options };
        })
        .filter((entry) => entry && entry.key && entry.label);
}

filterSchemaRows.addEventListener("click", (e) => {
    const btn = e.target.closest('[data-action="remove-filter-row"]');
    if (btn) btn.closest("div.flex.items-start")?.remove();
});

addFilterRowBtn.addEventListener("click", () => addFilterRow());

// Template preset buttons
const presetContainer = document.getElementById("presetFilterButtons");
if (presetContainer) {
    presetContainer.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-preset]");
        if (!btn) return;
        const presetKey = btn.dataset.preset;
        if (PRESET_SCHEMAS[presetKey]) {
            addFilterRow(PRESET_SCHEMAS[presetKey]);
            filterSchemaRows.scrollTop = filterSchemaRows.scrollHeight;
        }
    });
}

// ── Promo Banner toggle ────────────────────────────────────────────────────────

promoEnabledInput.addEventListener("change", () => {
    promoBannerFields.classList.toggle("hidden", !promoEnabledInput.checked);
});



function openModal(category = null) {
    _editingId = category?.categoryId ?? null;
    modalTitle.textContent = category ? "Edit Kategori" : "Tambah Kategori";
    nameInput.value   = category?.name        ?? "";
    descInput.value   = category?.description ?? "";
    statusInput.value = category?.status      ?? "ACTIVE";
    iconInput.value   = category?.icon        ?? "category";
    iconSymbol.textContent = category?.icon   ?? "category";
    formError.classList.add("hidden");
    formError.textContent = "";
    submitBtn.disabled = false;
    submitBtn.textContent = "Simpan";

    // Filter schema
    clearFilterRows();
    const schema = Array.isArray(category?.filterSchema) ? category.filterSchema : [];
    schema.forEach((entry) => addFilterRow(entry));

    // Promo banner
    const promo = category?.promoBanner ?? {};
    promoEnabledInput.checked = !!promo.enabled;
    promoBannerFields.classList.toggle("hidden", !promo.enabled);
    promoTitleInput.value       = promo.title       ?? "";
    promoHeadlineInput.value    = promo.headline    ?? "";
    promoButtonLabelInput.value = promo.buttonLabel ?? "";
    promoButtonLinkInput.value  = promo.buttonLink  ?? "";

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    nameInput.focus();
}

function closeModal() {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    _editingId = null;
    categoryForm.reset();
}

// ── Delete dialog ─────────────────────────────────────────────────────────────

function openDeleteDialog(categoryId, name) {
    _pendingDeleteId = categoryId;
    deleteDialogName.textContent = name;
    deleteDialog.classList.remove("hidden");
    deleteDialog.classList.add("flex");
}

function closeDeleteDialog() {
    deleteDialog.classList.add("hidden");
    deleteDialog.classList.remove("flex");
    _pendingDeleteId = null;
}

// ── Form submit ───────────────────────────────────────────────────────────────

async function handleSubmit(event) {
    event.preventDefault();

    const name        = nameInput.value.trim();
    const description = descInput.value.trim();
    const status      = statusInput.value;
    const icon        = iconInput.value.trim() || "category";
    const filterSchema = collectFilterSchema();
    const promoBanner = {
        enabled: promoEnabledInput.checked,
        title: promoTitleInput.value.trim(),
        headline: promoHeadlineInput.value.trim(),
        buttonLabel: promoButtonLabelInput.value.trim(),
        buttonLink: promoButtonLinkInput.value.trim(),
    };

    if (!name) {
        showFormError("Nama kategori wajib diisi.");
        return;
    }

    submitBtn.disabled    = true;
    submitBtn.textContent = "Menyimpan...";
    formError.classList.add("hidden");

    try {
        const payload = { name, description, status, icon, filterSchema, promoBanner };
        if (_editingId) {
            await CategoryService.update(_editingId, payload);
            showToast("Kategori berhasil diperbarui.", "success");
        } else {
            await CategoryService.create(payload);
            showToast("Kategori berhasil ditambahkan.", "success");
        }
        closeModal();
        await loadCategories();
    } catch (err) {
        showFormError(err.message || "Terjadi kesalahan.");
        submitBtn.disabled    = false;
        submitBtn.textContent = "Simpan";
    }
}

function showFormError(msg) {
    formError.textContent = msg;
    formError.classList.remove("hidden");
}

// ── Delete confirm ────────────────────────────────────────────────────────────

async function handleDeleteConfirm() {
    if (!_pendingDeleteId) return;
    const id = _pendingDeleteId;
    closeDeleteDialog();

    try {
        await CategoryService.remove(id);
        showToast("Kategori berhasil dihapus.", "success");
        await loadCategories();
    } catch (err) {
        showToast(err.message || "Gagal menghapus kategori.", "error");
    }
}

// ── Event wiring ──────────────────────────────────────────────────────────────

addBtn.addEventListener("click", () => openModal(null));
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);
categoryForm.addEventListener("submit", handleSubmit);

// Close modal on backdrop click
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
deleteDialog.addEventListener("click", (e) => { if (e.target === deleteDialog) closeDeleteDialog(); });

deleteConfirmBtn.addEventListener("click", handleDeleteConfirm);
deleteCancelBtn.addEventListener("click",  closeDeleteDialog);

// Live icon preview
iconInput.addEventListener("input", () => {
    iconSymbol.textContent = iconInput.value.trim() || "category";
});

// Search & filter (live)
searchInput.addEventListener("input",  renderTable);
statusFilter.addEventListener("change", renderTable);

// Refresh
refreshBtn.addEventListener("click", async () => {
    refreshBtn.querySelector(".material-symbols-outlined")?.classList.add("animate-spin");
    await loadCategories();
    refreshBtn.querySelector(".material-symbols-outlined")?.classList.remove("animate-spin");
});

// Table action delegation (edit / delete)
tbody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id     = btn.dataset.id;

    if (action === "edit") {
        const cat = _allCategories.find((c) => c.categoryId === id);
        if (cat) openModal(cat);
    }

    if (action === "delete") {
        openDeleteDialog(id, btn.dataset.name || id);
    }
});

// ── Utilities ─────────────────────────────────────────────────────────────────

function escHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
    // Initialize auto-refresh for categories page
    autoRefreshManager.initialize('categories', async () => {
        await loadCategories();
    }, {
        pollInterval: 10000, // 10 seconds
        enabled: true
    });

    loadCategories();
});
