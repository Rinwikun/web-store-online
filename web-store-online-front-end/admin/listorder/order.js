import { OrderService } from "../services/order-service.js";
import { PATHS } from "../constants/pathserver.js";
import { eventBus } from "../core/event-bus.js";
import { EVENTS } from "../core/events.js";
import autoRefreshManager from "../utils/auto-refresh.js";

// ── Nav path resolution ───────────────────────────────────────────────────────
document.querySelectorAll("[data-path]").forEach((link) => {
    const key = link.dataset.path;
    if (window.PATH?.[key]) link.href = window.PATH[key];
});

// ── Resolve path gambar dari backend menjadi URL absolut ─────────────────────
const SERVER_ORIGIN = PATHS.API_BASE_URL.replace(/\/api\/?$/, "");
function resolveImageUrl(imagePath) {
    if (!imagePath) return "";
    if (imagePath.startsWith("http")) return imagePath;
    return SERVER_ORIGIN + "/" + imagePath.replace(/^\//, "");
}

// ── Pilihan status pesanan (menu aksi) ───────────────────────────────────────
// Setiap status hanya menampilkan SATU aksi maju (next step) yang relevan.
// Status PENDING: tidak bisa disentuh sebelum pelanggan upload bukti.
// Status COMPLETED / CANCELLED: terkunci permanen.
const STATUS_FLOW = {
    // key = status saat ini → tampilkan tombol aksi untuk transisi ke status berikut
    CHECKING:   { value: "PROCESSING", label: "Tandai sebagai Proses",    icon: "conveyor_belt",  cls: "text-secondary" },
    PROCESSING: { value: "SHIPPING",   label: "Tandai sebagai Pengiriman", icon: "local_shipping", cls: "text-primary" },
    SHIPPING:   { value: "COMPLETED",  label: "Tandai sebagai Selesai",   icon: "check_circle",   cls: "text-primary" },
};

// Aksi "Tolak Pesanan" tersedia di status CHECKING saja (saat admin memeriksa bukti)
const CAN_REJECT = ["CHECKING"];

// ── State ─────────────────────────────────────────────────────────────────────
const State = {
    search: "",
    status: "",
    page: 1,
    pageSize: 50,
    total: 0,
    totalPages: 1,
    activeOrderId: null,
    activeRejectReason: "",
};

// ── DOM refs ──────────────────────────────────────────────────────────────────
const tbody          = document.getElementById("orderTableBody");
const searchInput    = document.getElementById("searchInput");
const statTotal      = document.getElementById("statTotal");
const statPending    = document.getElementById("statPending");
const statProcessing = document.getElementById("statProcessing");
const statCompleted  = document.getElementById("statCompleted");
const paginationInfo = document.getElementById("paginationInfo");

const floatingMenu   = document.getElementById("floatingAksiMenu");
const transferModal  = document.getElementById("transferModal");
const rejectModal    = document.getElementById("rejectReasonModal");
const confirmModal   = document.getElementById("rejectConfirmModal");

// ── Modal Handlers ────────────────────────────────────────────────────────────

function openModalElement(modal) {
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

function closeModalElement(modal) {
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

function closeAllModals() {
    closeModalElement(transferModal);
    closeModalElement(rejectModal);
    closeModalElement(confirmModal);
}

// Buka Modal Bukti Transfer
window.openTransferProofModal = function (orderID, proofUrl) {
    State.activeOrderId = orderID;
    const idText = document.getElementById("modalOrderID");
    const receiptImg = document.getElementById("receiptImage");

    if (idText) idText.innerText = "Pesanan #" + orderID;
    if (receiptImg) {
        if (proofUrl) {
            receiptImg.src = proofUrl;
            receiptImg.style.display = "";
        } else {
            receiptImg.src = "";
            receiptImg.style.display = "none";
        }
    }
    openModalElement(transferModal);
};

// Buka Modal Alasan Penolakan
function openRejectReasonModal(orderId) {
    State.activeOrderId = orderId;
    closeModalElement(transferModal);

    const titleId = document.getElementById("rejectModalOrderId");
    const input = document.getElementById("rejectReasonInput");
    if (titleId) titleId.innerText = "Pesanan #" + orderId;
    if (input) {
        input.value = "";
        setTimeout(() => input.focus(), 100);
    }
    openModalElement(rejectModal);
}

// Buka Modal Konfirmasi Akhir Penolakan
function openRejectConfirmModal(orderId, reason) {
    State.activeOrderId = orderId;
    State.activeRejectReason = reason;

    const confirmIdText = document.getElementById("confirmRejectOrderId");
    const previewBox = document.getElementById("confirmRejectReasonPreview");

    if (confirmIdText) confirmIdText.innerText = "#" + orderId;
    if (previewBox) {
        previewBox.textContent = reason ? `Alasan: "${reason}"` : "Tanpa catatan alasan tambahan.";
    }

    closeModalElement(rejectModal);
    openModalElement(confirmModal);
}

// Wire modal close buttons with data-modal-close
document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-modal-close]");
    if (closeBtn) {
        const modalId = closeBtn.dataset.modalClose;
        const targetModal = document.getElementById(modalId);
        if (targetModal) closeModalElement(targetModal);
    }
});

// Modal Bukti Transfer - Tombol Konfirmasi (PENDING+proof → CHECKING)
document.getElementById("modalConfirmBtn")?.addEventListener("click", async () => {
    if (!State.activeOrderId) return;
    const orderId = State.activeOrderId;
    const btn = document.getElementById("modalConfirmBtn");
    btn.disabled = true;
    try {
        await OrderService.updateStatus(orderId, {
            orderStatus: "CHECKING",
            paymentStatus: "PROCESSING",
        });
        closeModalElement(transferModal);
        loadOrders();
    } catch (err) {
        alert("Gagal mengonfirmasi pembayaran: " + (err.message || "Kesalahan server."));
    } finally {
        btn.disabled = false;
    }
});

// Modal Bukti Transfer - Tombol Tolak
document.getElementById("modalRejectBtn")?.addEventListener("click", () => {
    if (!State.activeOrderId) return;
    openRejectReasonModal(State.activeOrderId);
});

// Modal Alasan Gagal - Tombol Kirim Alasan Gagal
document.getElementById("submitRejectReasonBtn")?.addEventListener("click", () => {
    if (!State.activeOrderId) return;
    const input = document.getElementById("rejectReasonInput");
    const reason = (input?.value || "").trim();
    if (!reason) {
        alert("Harap masukkan alasan penolakan/kegagalan pesanan terlebih dahulu.");
        input?.focus();
        return;
    }
    openRejectConfirmModal(State.activeOrderId, reason);
});

// Modal Konfirmasi Akhir - Tombol "Ya, Tolak"
document.getElementById("confirmRejectFinalBtn")?.addEventListener("click", async () => {
    if (!State.activeOrderId) return;
    const orderId = State.activeOrderId;
    const reason = State.activeRejectReason;
    const btn = document.getElementById("confirmRejectFinalBtn");
    btn.disabled = true;

    try {
        await OrderService.updateStatus(orderId, {
            orderStatus: "CANCELLED",
            paymentStatus: "FAILED",
            notes: `Ditolak oleh admin: ${reason}`,
            cancelReason: reason,
        });
        closeModalElement(confirmModal);
        State.activeOrderId = null;
        State.activeRejectReason = "";
        loadOrders();
    } catch (err) {
        alert("Gagal menolak pesanan: " + (err.message || "Kesalahan server."));
    } finally {
        btn.disabled = false;
    }
});

window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeAllModals();
        hideFloatingMenu();
    }
});

// ── Floating Action Menu (Rendered Outside Table) ────────────────────────────

function hideFloatingMenu() {
    if (floatingMenu) {
        floatingMenu.classList.add("hidden");
        floatingMenu.innerHTML = "";
    }
}

function showFloatingMenuForButton(button) {
    const orderId = button.dataset.orderId;
    const currentStatus = button.dataset.currentStatus || "PENDING";
    const hasProof = button.dataset.hasProof === "1";
    State.activeOrderId = orderId;

    const locked = currentStatus === "COMPLETED" || currentStatus === "CANCELLED";

    // PENDING tanpa bukti: sama sekali tidak bisa disentuh
    const waitingPayment = currentStatus === "PENDING" && !hasProof;

    // PENDING dengan bukti: admin bisa konfirmasi (lanjut ke CHECKING) atau tolak
    const pendingWithProof = currentStatus === "PENDING" && hasProof;

    // Ambil aksi maju dari STATUS_FLOW
    const nextAction = STATUS_FLOW[currentStatus];
    const canReject   = CAN_REJECT.includes(currentStatus);

    let menuHtml = "";

    if (waitingPayment) {
        menuHtml = `
        <div class="px-4 py-3 space-y-1">
            <p class="text-label-sm font-semibold text-on-surface">Menunggu Pembayaran</p>
            <p class="text-label-sm text-on-surface-variant leading-relaxed">
                Pesanan ini tidak bisa disentuh sampai pelanggan mengunggah bukti pembayaran.
            </p>
        </div>`;
    } else if (locked) {
        const icon  = currentStatus === "COMPLETED" ? "check_circle" : "cancel";
        const color = currentStatus === "COMPLETED" ? "text-primary"  : "text-error";
        menuHtml = `
        <div class="px-4 py-3 space-y-1">
            <p class="text-label-sm font-semibold text-on-surface flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[16px] ${color}">${icon}</span>
                Status Final
            </p>
            <p class="text-label-sm text-on-surface-variant leading-relaxed">
                Pesanan ini sudah ${currentStatus === "COMPLETED" ? "selesai" : "dibatalkan"} dan tidak bisa diubah lagi.
            </p>
        </div>`;
    } else if (pendingWithProof) {
        // Bukti sudah ada → konfirmasi masuk pengecekan atau tolak
        menuHtml = `
        <div class="px-4 py-2 border-b border-outline-variant/20 mb-1">
            <p class="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider">Validasi Bukti Transfer</p>
        </div>
        <button type="button"
            class="w-full flex items-center gap-2.5 px-4 py-2.5 text-label-md text-secondary hover:bg-surface-container transition-colors"
            data-menu-action="CHECKING" data-order-id="${orderId}">
            <span class="material-symbols-outlined text-[18px]">pending</span>
            <span>Konfirmasi — Mulai Pengecekan</span>
        </button>
        <button type="button"
            class="w-full flex items-center gap-2.5 px-4 py-2.5 text-label-md text-error font-semibold hover:bg-error/5 transition-colors border-t border-outline-variant/20 mt-1 pt-2"
            data-menu-action="REJECT" data-order-id="${orderId}">
            <span class="material-symbols-outlined text-[18px]">cancel</span>
            <span>Tolak Pesanan</span>
        </button>`;
    } else {
        // Status CHECKING / PROCESSING / SHIPPING → tampilkan hanya 1 aksi maju
        const headerLabel = {
            CHECKING:   "Admin sedang mengecek bukti transfer",
            PROCESSING: "Pesanan sedang dikemas / disiapkan",
            SHIPPING:   "Pesanan sedang dalam pengiriman",
        }[currentStatus] || "";

        menuHtml = `
        <div class="px-4 py-2 border-b border-outline-variant/20 mb-1">
            <p class="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider">${esc(headerLabel)}</p>
        </div>`;

        if (nextAction) {
            menuHtml += `
        <button type="button"
            class="w-full flex items-center gap-2.5 px-4 py-2.5 text-label-md ${nextAction.cls} hover:bg-surface-container transition-colors"
            data-menu-action="${nextAction.value}" data-order-id="${orderId}">
            <span class="material-symbols-outlined text-[18px]">${nextAction.icon}</span>
            <span>${nextAction.label}</span>
        </button>`;
        }

        if (canReject) {
            menuHtml += `
        <button type="button"
            class="w-full flex items-center gap-2.5 px-4 py-2.5 text-label-md text-error font-semibold hover:bg-error/5 transition-colors border-t border-outline-variant/20 mt-1 pt-2"
            data-menu-action="REJECT" data-order-id="${orderId}">
            <span class="material-symbols-outlined text-[18px]">cancel</span>
            <span>Tolak Pesanan</span>
        </button>`;
        }
    }

    floatingMenu.innerHTML = menuHtml;
    floatingMenu.classList.remove("hidden");

    // Posisi menu
    const rect = button.getBoundingClientRect();
    const menuWidth = 224;
    const menuHeight = floatingMenu.scrollHeight || 160;

    let left = rect.right - menuWidth;
    if (left < 10) left = 10;
    if (left + menuWidth > window.innerWidth - 10) left = window.innerWidth - menuWidth - 10;

    const spaceBelow = window.innerHeight - rect.bottom;
    const top = (spaceBelow >= menuHeight + 10 || rect.top < menuHeight)
        ? rect.bottom + 6
        : rect.top - menuHeight - 6;

    floatingMenu.style.left = `${left}px`;
    floatingMenu.style.top  = `${top}px`;
}

// Floating menu action listener
floatingMenu?.addEventListener("click", async (e) => {
    const option = e.target.closest("[data-menu-action]");
    if (!option) return;

    const action = option.dataset.menuAction;
    const orderId = option.dataset.orderId;
    hideFloatingMenu();

    if (action === "REJECT") {
        openRejectReasonModal(orderId);
        return;
    }

    // CHECKING = konfirmasi pembayaran diterima (dari PENDING+proof)
    if (action === "CHECKING") {
        try {
            await OrderService.updateStatus(orderId, {
                orderStatus: "CHECKING",
                paymentStatus: "PROCESSING",
            });
            loadOrders();
        } catch (err) {
            alert("Gagal mengonfirmasi pembayaran: " + (err.message || "Kesalahan server."));
        }
        return;
    }

    try {
        await OrderService.updateStatus(orderId, { orderStatus: action });
        loadOrders();
    } catch (err) {
        alert("Gagal memperbarui status: " + (err.message || "Kesalahan tidak diketahui."));
    }
});

// Close floating menu on scroll or click outside
document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-aksi-toggle]") && !e.target.closest("#floatingAksiMenu")) {
        hideFloatingMenu();
    }
});

window.addEventListener("scroll", () => hideFloatingMenu(), { passive: true });
window.addEventListener("resize", () => hideFloatingMenu());

// ── Load & render ─────────────────────────────────────────────────────────────

async function loadOrders() {
    setTableLoading(true);
    try {
        const params = { page: State.page, limit: State.pageSize };
        if (State.search) params.search = State.search;
        if (State.status) params.status  = State.status;

        const result = await OrderService.getAll(params);

        const orders = result?.orders ?? [];
        const stats  = result?.stats  ?? {};
        const pagination = result?.pagination ?? {};

        State.total      = pagination.total      ?? orders.length;
        State.totalPages = pagination.totalPages ?? 1;
        State.page       = pagination.page        ?? State.page;

        renderTable(orders);
        renderStats(stats);
        updatePaginationInfo(orders.length);
    } catch (err) {
        renderError(err.message || "Gagal memuat pesanan.");
    } finally {
        setTableLoading(false);
    }
}

// ── Stats ─────────────────────────────────────────────────────────────────────

function renderStats(stats) {
    if (statTotal)      statTotal.textContent      = (stats.total     ?? 0).toLocaleString("id-ID");
    if (statPending)    statPending.textContent    = (stats.pending    ?? 0).toLocaleString("id-ID");
    if (statProcessing) statProcessing.textContent = (stats.processing ?? 0).toLocaleString("id-ID");
    if (statCompleted)  statCompleted.textContent  = (stats.completed  ?? 0).toLocaleString("id-ID");
}

// ── Table render ──────────────────────────────────────────────────────────────

function renderTable(orders) {
    if (!orders.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-16">
                    <span class="material-symbols-outlined text-4xl block mb-2 opacity-30">receipt_long</span>
                    <p class="text-sm text-on-surface-variant">
                        ${State.search || State.status
                            ? "Tidak ada pesanan untuk filter ini."
                            : "Belum ada pesanan masuk."}
                    </p>
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = orders.map((o) => {
        const id       = esc(o.orderId || "");
        const name     = esc(o.customerName || "—");
        const initials = (o.customerName || "?").trim().slice(0, 2).toUpperCase();
        const date     = formatDate(o.createdAt);
        const total    = formatRp(o.totalAmount ?? 0);
        const status   = String(o.orderStatus || "PENDING");

        const statusMap = {
            PENDING:    { label: "Menunggu Pembayaran", cls: "bg-error-container text-on-error-container" },
            CHECKING:   { label: "Pengecekan oleh Admin", cls: "bg-tertiary-container text-on-tertiary-container" },
            PROCESSING: { label: "Proses",              cls: "bg-secondary-container text-on-secondary-container" },
            SHIPPING:   { label: "Pengiriman",          cls: "bg-primary-container text-on-primary-container" },
            COMPLETED:  { label: "Selesai",              cls: "bg-primary-fixed text-on-primary-fixed-variant" },
            CANCELLED:  { label: "Dibatalkan / Tolak",   cls: "bg-surface-container-highest text-on-surface-variant" },
        };
        const badge = statusMap[status] || statusMap.PENDING;

        const proofBtn = o.transferProof
            ? `<button class="flex items-center gap-2 px-4 py-2 bg-surface-container-high hover:bg-surface-variant text-on-surface-variant rounded-xl text-label-sm font-semibold transition-all"
                  onclick="openTransferProofModal('${id}', '${esc(resolveImageUrl(o.transferProof))}')">
                  <span class="material-symbols-outlined text-[18px]">visibility</span>
                  Lihat Bukti Pembayaran
              </button>`
            : `<span class="text-xs text-on-surface-variant italic">Belum ada bukti</span>`;

        return `
        <tr class="hover:bg-surface-container transition-colors">
            <td class="px-6 py-5 font-label-md text-label-md font-bold text-primary">#${id}</td>
            <td class="px-6 py-5">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-[10px] text-secondary font-bold">
                        ${esc(initials)}
                    </div>
                    <span class="font-body-md text-body-md">${name}</span>
                </div>
            </td>
            <td class="px-6 py-5 font-body-md text-body-md text-on-surface-variant">${date}</td>
            <td class="px-6 py-5 font-label-md text-label-md font-semibold">${total}</td>
            <td class="px-6 py-5">
                <span class="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold ${badge.cls}">
                    ${badge.label}
                </span>
            </td>
            <td class="px-6 py-5">${proofBtn}</td>
            <td class="px-6 py-5 text-right">
                <button
                    class="w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors"
                    data-aksi-toggle data-order-id="${id}" data-current-status="${status}" data-has-proof="${o.transferProof ? "1" : "0"}" aria-label="Aksi pesanan">
                    <span class="material-symbols-outlined">more_vert</span>
                </button>
            </td>
        </tr>`;
    }).join("");
}

// ── Loading/error states ──────────────────────────────────────────────────────

function setTableLoading(on) {
    if (on) {
        tbody.innerHTML = `
            <tr><td colspan="7" class="text-center py-16 text-on-surface-variant text-sm">
                <span class="material-symbols-outlined animate-spin text-primary text-3xl block mb-2">refresh</span>
                Memuat data...
            </td></tr>`;
    }
}

function renderError(message) {
    tbody.innerHTML = `
        <tr><td colspan="7" class="text-center py-16">
            <span class="material-symbols-outlined text-error text-4xl block mb-2">error</span>
            <p class="text-sm font-bold text-on-surface mb-1">Gagal memuat data</p>
            <p class="text-xs text-on-surface-variant">${esc(message)}</p>
        </td></tr>`;
}

function updatePaginationInfo(count) {
    if (!paginationInfo) return;
    const from = (State.page - 1) * State.pageSize + 1;
    const to   = from + count - 1;
    paginationInfo.textContent = State.total
        ? `Menampilkan ${from}–${to} dari ${State.total.toLocaleString("id-ID")} pesanan`
        : count ? `${count} pesanan` : "Tidak ada pesanan";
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
        loadOrders();
    });
});

tbody?.addEventListener("click", (e) => {
    const toggle = e.target.closest("[data-aksi-toggle]");
    if (toggle) {
        e.stopPropagation();
        showFloatingMenuForButton(toggle);
    }
});

// ── Bootstrap ─────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    // Initialize auto-refresh for orders page
    autoRefreshManager.initialize('orders', async () => {
        await loadOrders();
    }, {
        pollInterval: 10000, // 10 seconds
        enabled: true
    });

    loadOrders();
});
