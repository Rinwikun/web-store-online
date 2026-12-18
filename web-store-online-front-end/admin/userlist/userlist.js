import { CustomerService } from "../services/customer-service.js";
import { eventBus } from "../core/event-bus.js";
import { EVENTS } from "../core/events.js";
import autoRefreshManager from "../utils/auto-refresh.js";

// ── Nav path resolution ───────────────────────────────────────────────────────
document.querySelectorAll("[data-path]").forEach((link) => {
    const key = link.dataset.path;
    if (window.PATH?.[key]) link.href = window.PATH[key];
});

// ── State ─────────────────────────────────────────────────────────────────────
const State = {
    search: "",
    page: 1,
    pageSize: 50,
    total: 0,
};

// ── DOM refs ──────────────────────────────────────────────────────────────────
const tbody          = document.getElementById("customer-table-body");
const searchInput    = document.getElementById("user-search");
const statTotal      = document.getElementById("statTotal");
const statActive     = document.getElementById("statActive");
const statDistricts  = document.getElementById("statDistricts");
const statAvgTrans   = document.getElementById("statAvgTrans");
const pageInfo       = document.getElementById("userlist-page-info");
const pageLabel      = document.getElementById("userlist-page-label");
const prevBtn        = document.getElementById("userlist-prev");
const nextBtn        = document.getElementById("userlist-next");

const addCustModal   = document.getElementById("addCustomerModal");
const addCustForm    = document.getElementById("addCustomerForm");
const openAddBtn     = document.getElementById("openAddCustomerBtn");

const ordersModal    = document.getElementById("customerOrdersModal");
const ordersContainer = document.getElementById("customerOrdersContainer");

// ── Modal Handlers ────────────────────────────────────────────────────────────

function openModal(modal) {
    if (!modal) return;
    const content = modal.querySelector(".modal-content");
    modal.classList.remove("hidden", "pointer-events-none");
    requestAnimationFrame(() => {
        modal.classList.add("opacity-100");
        if (content) {
            content.classList.remove("scale-95", "opacity-0");
            content.classList.add("scale-100", "opacity-100");
        }
    });
}

function closeModal(modal) {
    if (!modal) return;
    const content = modal.querySelector(".modal-content");
    modal.classList.remove("opacity-100");
    if (content) {
        content.classList.remove("scale-100", "opacity-100");
        content.classList.add("scale-95", "opacity-0");
    }
    setTimeout(() => {
        modal.classList.add("hidden", "pointer-events-none");
    }, 250);
}

document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-modal-close]");
    if (closeBtn) {
        const modalId = closeBtn.dataset.modalClose;
        const targetModal = document.getElementById(modalId);
        if (targetModal) closeModal(targetModal);
    }
});

window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeModal(addCustModal);
        closeModal(ordersModal);
    }
});

// ── Tambah Pelanggan Form ─────────────────────────────────────────────────────

openAddBtn?.addEventListener("click", () => {
    addCustForm?.reset();
    openModal(addCustModal);
});

addCustForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById("saveCustomerBtn");
    const originalText = saveBtn.innerHTML;

    const payload = {
        name: document.getElementById("custName")?.value.trim(),
        phone: document.getElementById("custPhone")?.value.trim(),
        email: document.getElementById("custEmail")?.value.trim() || undefined,
        district: document.getElementById("custDistrict")?.value.trim(),
        address: document.getElementById("custAddress")?.value.trim(),
        password: document.getElementById("custPassword")?.value.trim() || "123456",
    };

    saveBtn.disabled = true;
    saveBtn.innerHTML = `<span class="material-symbols-outlined animate-spin text-[18px]">sync</span> Menyimpan...`;

    try {
        await CustomerService.create(payload);
        closeModal(addCustModal);
        addCustForm.reset();
        loadCustomers();
    } catch (err) {
        alert("Gagal menambahkan pelanggan: " + (err.message || "Kesalahan server."));
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = originalText;
    }
});

// ── Lihat Riwayat Belanja Pelanggan ────────────────────────────────────────────

async function showCustomerOrders(customerId, customerName, customerPhone, customerEmail) {
    const custNameText = document.getElementById("orderModalCustName");
    const custContactText = document.getElementById("orderModalCustContact");
    const custInitials = document.getElementById("orderModalInitials");
    const totalCountText = document.getElementById("orderModalTotalCount");
    const totalSpentText = document.getElementById("orderModalTotalSpent");

    if (custNameText) custNameText.textContent = customerName || "Pelanggan";
    if (custContactText) custContactText.textContent = [customerPhone, customerEmail].filter(Boolean).join(" • ") || "—";
    if (custInitials) custInitials.textContent = (customerName || "CU").trim().slice(0, 2).toUpperCase();
    if (totalCountText) totalCountText.textContent = "Memuat...";
    if (totalSpentText) totalSpentText.textContent = "Memuat...";

    ordersContainer.innerHTML = `
        <div class="text-center py-10 text-on-surface-variant text-sm">
            <span class="material-symbols-outlined animate-spin text-primary text-3xl block mb-2">refresh</span>
            Memuat riwayat belanja...
        </div>`;

    openModal(ordersModal);

    try {
        const data = await CustomerService.getOrders(customerId);
        const orders = data?.orders || [];
        const totalOrders = data?.totalOrders ?? orders.length;
        const totalSpent = data?.totalSpent ?? 0;

        if (totalCountText) totalCountText.textContent = `${totalOrders} Pesanan`;
        if (totalSpentText) totalSpentText.textContent = formatRp(totalSpent);

        if (!orders.length) {
            ordersContainer.innerHTML = `
                <div class="text-center py-12">
                    <span class="material-symbols-outlined text-4xl block mb-2 opacity-30 text-on-surface-variant">shopping_bag</span>
                    <p class="text-sm font-semibold text-on-surface">Belum ada riwayat pesanan</p>
                    <p class="text-xs text-on-surface-variant mt-1">Pelanggan ini belum pernah melakukan checkout pesanan.</p>
                </div>`;
            return;
        }

        ordersContainer.innerHTML = orders.map((o) => {
            const id = esc(o.orderId || "");
            const date = formatDate(o.createdAt);
            const total = formatRp(o.totalAmount || 0);
            const status = String(o.orderStatus || "PENDING");
            const items = o.items || [];

            const statusMap = {
                PENDING:    { label: "Menunggu Pembayaran", cls: "bg-error-container text-on-error-container" },
                PROCESSING: { label: "Diproses",            cls: "bg-tertiary-container text-on-tertiary-container" },
                COMPLETED:  { label: "Selesai",              cls: "bg-primary-fixed text-on-primary-fixed-variant" },
                CANCELLED:  { label: "Dibatalkan",           cls: "bg-surface-container-highest text-on-surface-variant" },
            };
            const badge = statusMap[status] || statusMap.PENDING;

            const itemsSummary = items
                .map((i) => `${esc(i.name)} (x${i.quantity})`)
                .join(", ");

            return `
            <div class="p-4 bg-surface-container-low rounded-2xl border border-outline-variant/30 hover:border-primary/40 transition-all flex flex-col gap-2">
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <span class="font-label-md font-bold text-primary">#${id}</span>
                        <span class="text-xs text-on-surface-variant">• ${date}</span>
                    </div>
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badge.cls}">
                        ${badge.label}
                    </span>
                </div>
                <div class="text-xs text-on-surface-variant line-clamp-2">
                    <strong class="text-on-surface">Produk:</strong> ${itemsSummary || "—"}
                </div>
                <div class="flex items-center justify-between pt-2 border-t border-outline-variant/20 mt-1">
                    <span class="text-xs text-on-surface-variant">Total Pembayaran:</span>
                    <span class="font-label-md font-bold text-on-surface text-sm">${total}</span>
                </div>
            </div>`;
        }).join("");
    } catch (err) {
        ordersContainer.innerHTML = `
            <div class="text-center py-8 text-error">
                <span class="material-symbols-outlined text-3xl block mb-1">error</span>
                <p class="text-sm font-bold">Gagal memuat riwayat pesanan</p>
                <p class="text-xs opacity-80">${esc(err.message)}</p>
            </div>`;
    }
}

// ── Load & render ─────────────────────────────────────────────────────────────

async function loadCustomers() {
    setTableLoading(true);
    try {
        const params = { page: State.page, limit: State.pageSize };
        if (State.search) params.search = State.search;

        const result = await CustomerService.getAll(params);

        const customers = result?.customers ?? [];
        const stats      = result?.stats ?? {};
        const pagination = result?.pagination ?? {};

        State.total = pagination.total ?? customers.length;

        renderTable(customers);
        renderStats(stats);
        renderPagination(pagination, customers.length);
    } catch (err) {
        renderError(err.message || "Gagal memuat data pelanggan.");
    } finally {
        setTableLoading(false);
    }
}

// ── Stats ─────────────────────────────────────────────────────────────────────

function renderStats(stats) {
    if (statTotal)     statTotal.textContent     = (stats.total ?? 0).toLocaleString("id-ID");
    if (statActive)    statActive.textContent    = (stats.active ?? 0).toLocaleString("id-ID");
    if (statDistricts) statDistricts.textContent = `${stats.districts ?? 0} Kec.`;
    if (statAvgTrans)  statAvgTrans.textContent   = "Rp —";
}

// ── Table render ──────────────────────────────────────────────────────────────

function renderTable(customers) {
    if (!customers.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-16">
                    <span class="material-symbols-outlined text-4xl block mb-2 opacity-30">group</span>
                    <p class="text-sm text-on-surface-variant">
                        ${State.search ? "Tidak ada pelanggan untuk pencarian ini." : "Belum ada pelanggan terdaftar."}
                    </p>
                </td>
            </tr>`;
        return;
    }

    const colorClasses = [
        "bg-primary-fixed text-on-primary-fixed",
        "bg-tertiary-fixed text-on-tertiary-fixed",
        "bg-secondary-fixed text-on-secondary-fixed",
        "bg-primary-container text-on-primary-container",
        "bg-tertiary-container text-on-tertiary-container",
    ];

    tbody.innerHTML = customers.map((c, idx) => {
        const id        = esc(c.customerId || "");
        const name      = esc(c.name || "—");
        const email     = esc(c.email || "");
        const phone     = esc(c.phone || "—");
        const address   = esc(c.address || "—");
        const district  = esc(c.district || "—");
        const joinDate  = formatDate(c.createdAt);
        const initials  = (c.name || "?").trim().slice(0, 2).toUpperCase();
        const colorCls  = colorClasses[idx % colorClasses.length];

        return `
        <tr class="hover:bg-surface-container-low transition-colors group">
            <td class="px-6 py-5">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full ${colorCls} flex items-center justify-center text-on-primary-fixed font-bold font-label-md">
                        ${esc(initials)}
                    </div>
                    <div>
                        <p class="font-label-md text-label-md font-bold text-on-surface">${name}</p>
                        ${email ? `<p class="font-label-sm text-label-sm text-on-surface-variant">${email}</p>` : ""}
                    </div>
                </div>
            </td>
            <td class="px-6 py-5 font-body-md text-on-surface">${phone}</td>
            <td class="px-6 py-5 font-body-md text-on-surface max-w-[240px] truncate">${address}</td>
            <td class="px-6 py-5">
                <span class="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-label-sm font-medium">
                    ${district}
                </span>
            </td>
            <td class="px-6 py-5 font-body-md text-on-surface">${joinDate}</td>
            <td class="px-6 py-5 text-right">
                <button
                    class="inline-flex items-center gap-1.5 text-primary hover:bg-primary-container/20 px-3.5 py-1.5 rounded-xl transition-all font-label-md text-label-sm font-bold border border-primary/20 active:scale-95"
                    data-view-history="${id}"
                    data-cust-name="${name}"
                    data-cust-phone="${phone}"
                    data-cust-email="${email}">
                    <span class="material-symbols-outlined text-[16px]">receipt_long</span>
                    Lihat Riwayat Belanja
                </button>
            </td>
        </tr>`;
    }).join("");
}

// ── Click listener for history buttons ─────────────────────────────────────────

tbody?.addEventListener("click", (e) => {
    const historyBtn = e.target.closest("[data-view-history]");
    if (historyBtn) {
        const id = historyBtn.dataset.viewHistory;
        const name = historyBtn.dataset.custName;
        const phone = historyBtn.dataset.custPhone;
        const email = historyBtn.dataset.custEmail;
        showCustomerOrders(id, name, phone, email);
    }
});

// ── Pagination ────────────────────────────────────────────────────────────────

function renderPagination(pagination, shownCount) {
    const page       = pagination.page ?? State.page;
    const totalPages = pagination.totalPages ?? 1;
    const total      = pagination.total ?? State.total;
    const start      = total === 0 ? 0 : (page - 1) * State.pageSize + 1;
    const end        = (page - 1) * State.pageSize + shownCount;

    if (pageInfo) pageInfo.textContent = `Menampilkan ${start}–${end} dari ${total.toLocaleString("id-ID")} pelanggan`;
    if (pageLabel) pageLabel.textContent = `Halaman ${page} / ${totalPages}`;
    if (prevBtn) prevBtn.disabled = page <= 1;
    if (nextBtn) nextBtn.disabled = page >= totalPages;
}

function setTableLoading(on) {
    if (on) {
        tbody.innerHTML = `
            <tr><td colspan="6" class="text-center py-16 text-on-surface-variant text-sm">
                <span class="material-symbols-outlined animate-spin text-primary text-3xl block mb-2">refresh</span>
                Memuat data...
            </td></tr>`;
    }
}

function renderError(message) {
    tbody.innerHTML = `
        <tr><td colspan="6" class="text-center py-16">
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

function formatDate(dateStr) {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

let _searchTimer;
function debounce(fn, ms = 350) {
    clearTimeout(_searchTimer);
    _searchTimer = setTimeout(fn, ms);
}

// ── Event wiring ──────────────────────────────────────────────────────────────

searchInput?.addEventListener("input", () => {
    debounce(() => {
        State.search = searchInput.value.trim();
        State.page = 1;
        loadCustomers();
    });
});

prevBtn?.addEventListener("click", () => {
    if (State.page <= 1) return;
    State.page -= 1;
    loadCustomers();
});

nextBtn?.addEventListener("click", () => {
    State.page += 1;
    loadCustomers();
});

// ── Bootstrap ─────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    // Initialize auto-refresh for users page
    autoRefreshManager.initialize('users', async () => {
        await loadCustomers();
    }, {
        pollInterval: 10000, // 10 seconds
        enabled: true
    });

    loadCustomers();
});
