import { ProductService }  from "../services/product-service.js";
import { CategoryService } from "../services/category-service.js";
import { showToast }       from "../utils/ui-helpers.js";

// ── Nav path resolution ───────────────────────────────────────────────────────
document.querySelectorAll("[data-path]").forEach((link) => {
    const key = link.dataset.path;
    if (window.PATH?.[key]) link.href = window.PATH[key];
});

// ── State ─────────────────────────────────────────────────────────────────────
const State = {
    search:    "",
    category:  "",
    status:    "",
    sort:      "default",
    page:      1,
    pageSize:  20,
    totalPages: 1,
    total:     0,
};

// ── DOM refs ──────────────────────────────────────────────────────────────────
const tbody          = document.getElementById("productTableBody");
const searchInput    = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter   = document.getElementById("statusFilter");
const sortSelect     = document.getElementById("sortSelect");
const pageSizeSelect = document.getElementById("pageSizeSelect");
const tableInfo      = document.getElementById("tableInfo");
const pageNumbers    = document.getElementById("pageNumbers");
const firstPageBtn   = document.getElementById("firstPageBtn");
const prevPageBtn    = document.getElementById("prevPageBtn");
const nextPageBtn    = document.getElementById("nextPageBtn");
const lastPageBtn    = document.getElementById("lastPageBtn");
const refreshBtn     = document.getElementById("refreshBtn");
const filterBadge    = document.getElementById("activeFilterBadge");
const clearFiltersBtn = document.getElementById("clearFiltersBtn");

// Stats
const statActive       = document.getElementById("statActive");
const statDraft        = document.getElementById("statDraft");
const statLowStock     = document.getElementById("statLowStock");
const statUncategorized = document.getElementById("statUncategorized");

// ── Category dropdown population ──────────────────────────────────────────────
async function populateCategoryFilter() {
    try {
        const categories = await CategoryService.getAll();
        categoryFilter.innerHTML = `<option value="">Semua Kategori</option>`;
        (Array.isArray(categories) ? categories : []).forEach((cat) => {
            const opt = document.createElement("option");
            opt.value = cat.categoryId || cat.id || "";
            opt.textContent = cat.name;
            categoryFilter.appendChild(opt);
        });
    } catch {
        // non-critical — filter just won't show categories
    }
}

// ── Core fetch + render ───────────────────────────────────────────────────────
async function loadProducts() {
    setLoading(true);
    updateFilterBadge();

    try {
        const params = {
            page:   State.page,
            limit:  State.pageSize,
            sort:   State.sort,
        };
        if (State.search)   params.search   = State.search;
        if (State.category) params.category = State.category;
        if (State.status)   params.status   = State.status;

        const result = await ProductService.getAll(params);

        const products   = Array.isArray(result?.data) ? result.data : [];
        const pagination = result?.pagination ?? {};

        State.total      = pagination.total      ?? products.length;
        State.totalPages = pagination.totalPages  ?? 1;
        State.page       = pagination.page        ?? State.page;

        renderTable(products);
        renderPagination();
        updateTableInfo(products.length);

    } catch (err) {
        renderError(err.message || "Gagal memuat produk.");
    } finally {
        setLoading(false);
    }
}

// ── Stats: separate call to health endpoint ───────────────────────────────────
async function loadStats() {
    try {
        const health = await ProductService.getDatabaseHealth();
        const summary = health?.data?.summary ?? {};

        statActive.textContent       = (summary.totalPublished ?? "—").toLocaleString("id-ID");
        statDraft.textContent        = (summary.totalDraft     ?? "—").toLocaleString("id-ID");
        statLowStock.textContent     = health?.data?.lowStock?.count ?? "—";
        statUncategorized.textContent = health?.data?.uncategorized  ?? "—";
    } catch {
        // stats are non-critical
    }
}

// ── Table render ──────────────────────────────────────────────────────────────
function renderTable(products) {
    if (!products.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-16">
                    <span class="material-symbols-outlined text-4xl block mb-2 opacity-30">inventory</span>
                    <p class="text-sm text-on-surface-variant">
                        ${State.search || State.category || State.status
                            ? "Tidak ada produk untuk filter ini."
                            : "Belum ada produk. Tambahkan produk baru dari halaman ini."}
                    </p>
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = products.map((p) => {
        const id       = esc(p.productId || p.internalId || "");
        const name     = esc(p.name || "");
        const sku      = esc(p.sku || "");
        const category = esc(p.category || p.categoryId || "—");
        const price    = formatRp(p.sellingPrice ?? 0);
        const stock    = p.stock ?? 0;
        const status   = String(p.status || "DRAFT");

        const stockBadge = stock <= 0
            ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-error-container text-on-error-container">
                   <span class="w-1.5 h-1.5 rounded-full bg-error"></span>${stock}
               </span>`
            : stock <= 5
            ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-error-container/50 text-error">
                   <span class="material-symbols-outlined text-[12px]">warning</span>${stock}
               </span>`
            : `<span class="text-sm font-medium text-on-surface">${stock.toLocaleString("id-ID")}</span>`;

        const statusColors = {
            PUBLISHED: "bg-primary-container/30 text-primary",
            DRAFT:     "bg-surface-container-highest text-on-surface-variant",
            ARCHIVED:  "bg-secondary-container text-on-secondary-container",
        };
        const statusBadge = `<span class="inline-flex px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide ${statusColors[status] || statusColors.DRAFT}">${status}</span>`;

        const thumbnail = p.thumbnail || p.image || "";
        const imgHtml = thumbnail
            ? `<img src="${esc(thumbnail)}" alt="Preview ${name}" class="w-full h-full object-cover" onerror="this.remove(); this.parentElement.insertAdjacentHTML('beforeend', '<span class=&quot;material-symbols-outlined text-on-surface-variant text-[20px]&quot;>image</span>')">`
            : `<span class="material-symbols-outlined text-on-surface-variant text-[20px]">image</span>`;

        return `
        <tr class="hover:bg-surface-container-low/50 transition-colors group">
            <td class="px-5 py-3">
                <div class="w-11 h-11 rounded-lg bg-surface-container border border-outline-variant/50 overflow-hidden flex items-center justify-center flex-shrink-0">
                    ${imgHtml}
                </div>
            </td>
            <td class="px-5 py-3">
                <div class="font-medium text-on-surface text-sm leading-tight">${name}</div>
                <div class="text-xs text-on-surface-variant font-mono mt-0.5">${id}${sku ? ` · ${sku}` : ""}</div>
            </td>
            <td class="px-5 py-3">
                ${category !== "—"
                    ? `<span class="px-2.5 py-0.5 bg-secondary-container/50 text-on-secondary-container rounded-full text-xs font-medium">${category}</span>`
                    : `<span class="text-xs text-on-surface-variant italic">Tanpa kategori</span>`}
            </td>
            <td class="px-5 py-3 text-right font-medium text-sm text-on-surface">${price}</td>
            <td class="px-5 py-3 text-center">${stockBadge}</td>
            <td class="px-5 py-3 text-center">${statusBadge}</td>
            <td class="px-5 py-3 text-right">
                <div class="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a href="./tambahproduk.html?edit=${encodeURIComponent(id)}"
                        class="p-1.5 rounded-lg hover:bg-primary-container/20 text-on-surface-variant hover:text-primary transition-colors"
                        title="Edit produk">
                        <span class="material-symbols-outlined text-[18px]">edit</span>
                    </a>
                </div>
            </td>
        </tr>`;
    }).join("");
}

// ── Pagination render ─────────────────────────────────────────────────────────
function renderPagination() {
    const { page, totalPages } = State;

    firstPageBtn.disabled = page <= 1;
    prevPageBtn.disabled  = page <= 1;
    nextPageBtn.disabled  = page >= totalPages;
    lastPageBtn.disabled  = page >= totalPages;

    // Page number buttons — show up to 5 around current
    const pages = buildPageRange(page, totalPages);
    pageNumbers.innerHTML = pages.map((p) => {
        if (p === "…") {
            return `<span class="px-2 py-1 text-xs text-on-surface-variant">…</span>`;
        }
        const active = p === page;
        return `<button type="button" data-page="${p}"
            class="w-8 h-8 text-xs rounded font-medium transition-colors
                ${active
                    ? "bg-primary text-on-primary"
                    : "hover:bg-surface-container-high text-on-surface"}">
            ${p}
        </button>`;
    }).join("");
}

function buildPageRange(current, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages = [];
    pages.push(1);
    if (current > 3) pages.push("…");
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
        pages.push(i);
    }
    if (current < total - 2) pages.push("…");
    pages.push(total);
    return pages;
}

function updateTableInfo(count) {
    const from = (State.page - 1) * State.pageSize + 1;
    const to   = from + count - 1;
    tableInfo.textContent = State.total
        ? `Menampilkan ${from}–${to} dari ${State.total.toLocaleString("id-ID")} produk`
        : count ? `${count} produk` : "Tidak ada produk";
}

// ── Filter badge ──────────────────────────────────────────────────────────────
function updateFilterBadge() {
    const active = [State.search, State.category, State.status].filter(Boolean).length;
    if (active) {
        filterBadge.textContent = `${active} filter aktif`;
        filterBadge.classList.remove("hidden");
        clearFiltersBtn.classList.remove("hidden");
    } else {
        filterBadge.classList.add("hidden");
        clearFiltersBtn.classList.add("hidden");
    }
}

// ── Loading/error states ──────────────────────────────────────────────────────
function setLoading(on) {
    if (on) {
        tbody.innerHTML = `
            <tr><td colspan="7" class="text-center py-16 text-on-surface-variant text-sm">
                <span class="material-symbols-outlined animate-spin text-primary text-3xl block mb-2">refresh</span>
                Memuat data...
            </td></tr>`;
    }
    refreshBtn.querySelector(".material-symbols-outlined")
        ?.classList.toggle("animate-spin", on);
    refreshBtn.disabled = on;
}

function renderError(message) {
    tbody.innerHTML = `
        <tr><td colspan="7" class="text-center py-16">
            <span class="material-symbols-outlined text-error text-4xl block mb-2">error</span>
            <p class="text-sm font-bold text-on-surface mb-1">Gagal memuat data</p>
            <p class="text-xs text-on-surface-variant">${esc(message)}</p>
        </td></tr>`;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function esc(v) {
    return String(v ?? "")
        .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
        .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

function formatRp(n) {
    return "Rp\u00a0" + Number(n).toLocaleString("id-ID");
}

let _searchTimer;
function debounce(fn, ms = 350) {
    clearTimeout(_searchTimer);
    _searchTimer = setTimeout(fn, ms);
}

// ── Event wiring ──────────────────────────────────────────────────────────────

searchInput.addEventListener("input", () => {
    debounce(() => {
        State.search = searchInput.value.trim();
        State.page   = 1;
        loadProducts();
    });
});

categoryFilter.addEventListener("change", () => {
    State.category = categoryFilter.value;
    State.page     = 1;
    loadProducts();
});

statusFilter.addEventListener("change", () => {
    State.status = statusFilter.value;
    State.page   = 1;
    loadProducts();
});

sortSelect.addEventListener("change", () => {
    State.sort = sortSelect.value;
    State.page = 1;
    loadProducts();
});

pageSizeSelect.addEventListener("change", () => {
    State.pageSize = Number(pageSizeSelect.value);
    State.page     = 1;
    loadProducts();
});

clearFiltersBtn.addEventListener("click", () => {
    State.search   = "";
    State.category = "";
    State.status   = "";
    State.sort     = "default";
    State.page     = 1;
    searchInput.value      = "";
    categoryFilter.value   = "";
    statusFilter.value     = "";
    sortSelect.value       = "default";
    loadProducts();
});

refreshBtn.addEventListener("click", () => {
    loadProducts();
    loadStats();
});

// Pagination buttons
firstPageBtn.addEventListener("click", () => { State.page = 1; loadProducts(); });
prevPageBtn.addEventListener("click",  () => { if (State.page > 1) { State.page--; loadProducts(); } });
nextPageBtn.addEventListener("click",  () => { if (State.page < State.totalPages) { State.page++; loadProducts(); } });
lastPageBtn.addEventListener("click",  () => { State.page = State.totalPages; loadProducts(); });

// Page number delegation
pageNumbers.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-page]");
    if (!btn) return;
    const p = Number(btn.dataset.page);
    if (p && p !== State.page) { State.page = p; loadProducts(); }
});

// ── Bootstrap ─────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    populateCategoryFilter();
    loadProducts();
    loadStats();
});
