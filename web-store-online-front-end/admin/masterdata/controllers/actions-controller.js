import { ProductService } from "../../services/product-service.js";
import { showToast, showConfirmDialog } from "../../utils/ui-helpers.js";
import { eventBus } from "../../core/event-bus.js";
import { EVENTS } from "../../core/events.js";
import { Debug } from "../../core/debug.js";
import { openEditProduct } from "./create-product-controller.js";

// ─── Portal dropdown (rendered into <body> to escape table overflow/z-index) ──

let _portal = null;
let _activeProductId = null;
let _activeTrigger = null;

function getPortal() {
    if (!_portal) {
        _portal = document.createElement("div");
        _portal.id = "actionMenuPortal";
        _portal.className = [
            "hidden fixed z-[9999] w-44",
            "bg-surface-container-lowest border border-outline-variant",
            "rounded-xl shadow-lg py-1 overflow-hidden",
        ].join(" ");
        document.body.appendChild(_portal);
    }
    return _portal;
}

function buildMenuItems(productId, status) {
    const isArchived = status === "ARCHIVED";
    const isDraft = status === "DRAFT";
    const isPublished = status === "PUBLISHED";
    const isTrashed = status === "TRASHED";

    const statusButton = (label, icon, value, active) => `
        <button type="button"
            class="w-full px-3 py-2.5 text-left text-sm hover:bg-surface-container flex items-center gap-2 transition-colors ${active ? "opacity-50 cursor-not-allowed" : ""}"
            data-portal-action="status" data-status="${value}" data-product-id="${productId}" ${active ? "disabled" : ""}>
            <span class="material-symbols-outlined text-[18px] text-on-surface-variant">${icon}</span>
            ${label}
            ${active ? '<span class="ml-auto material-symbols-outlined text-[16px] text-primary">check</span>' : ""}
        </button>
    `;

    return `
        <button type="button"
            class="w-full px-3 py-2.5 text-left text-sm hover:bg-surface-container flex items-center gap-2 transition-colors"
            data-portal-action="edit" data-product-id="${productId}">
            <span class="material-symbols-outlined text-[18px] text-on-surface-variant">edit</span>
            Edit
        </button>
        ${isArchived ? `
        <button type="button"
            class="w-full px-3 py-2.5 text-left text-sm hover:bg-surface-container flex items-center gap-2 transition-colors"
            data-portal-action="restore" data-product-id="${productId}">
            <span class="material-symbols-outlined text-[18px] text-on-surface-variant">undo</span>
            Pulihkan
        </button>
        ` : `
        <button type="button"
            class="w-full px-3 py-2.5 text-left text-sm hover:bg-surface-container flex items-center gap-2 transition-colors"
            data-portal-action="archive" data-product-id="${productId}">
            <span class="material-symbols-outlined text-[18px] text-on-surface-variant">archive</span>
            Arsipkan
        </button>
        `}
        ${statusButton("Draft", "edit_note", "DRAFT", isDraft)}
        ${statusButton("PUBLISHED", "publish", "PUBLISHED", isPublished)}
        ${isTrashed ? "" : statusButton("Pindahkan ke Sampah", "delete_sweep", "TRASHED", false)}
        <div class="my-1 border-t border-outline-variant/50"></div>
        <button type="button"
            class="w-full px-3 py-2.5 text-left text-sm hover:bg-error-container text-error flex items-center gap-2 transition-colors"
            data-portal-action="delete" data-product-id="${productId}">
            <span class="material-symbols-outlined text-[18px]">delete</span>
            Hapus
        </button>
    `;
}

function openPortal(trigger, productId, status) {
    const portal = getPortal();
    _activeProductId = productId;
    _activeTrigger = trigger;

    // Pastikan tombol aksi terlihat (tabel bisa scroll horizontal)
    trigger.scrollIntoView({ block: "nearest", inline: "nearest" });

    portal.innerHTML = buildMenuItems(productId, status);

    // Tampilkan dulu (satu frame JS, tanpa flicker) agar tinggi terukur asli
    portal.classList.remove("hidden");

    // Position: below the trigger button, aligned to its right edge
    const rect = trigger.getBoundingClientRect();
    const portalWidth = portal.offsetWidth || 176;
    const portalHeight = portal.offsetHeight || 230;

    // Horizontal: ikuti posisi tombol, jangan keluar layar
    let left = rect.right - portalWidth;
    if (left < 8) left = 8;
    if (left + portalWidth > window.innerWidth - 8) left = window.innerWidth - portalWidth - 8;

    // Vertikal: buka ke bawah; jika tidak muat, buka ke atas
    let top = rect.bottom + 4;
    if (top + portalHeight > window.innerHeight - 8) {
        top = rect.top - portalHeight - 4;
    }
    if (top < 8) top = 8;

    portal.style.left = `${left}px`;
    portal.style.top = `${top}px`;
}

function closePortal() {
    _portal?.classList.add("hidden");
    _activeProductId = null;
    _activeTrigger = null;
}

// ─── Init ─────────────────────────────────────────────────────────────────────

export function initializeActions() {
    const tbody = document.getElementById("productTableBody");
    if (!tbody || tbody.dataset.actionsBound === "true") return;

    tbody.dataset.actionsBound = "true";
    tbody.addEventListener("click", handleTableClick);

    // Portal action handler (delegated on body)
    document.body.addEventListener("click", handlePortalClick);

    // Close portal when clicking outside
    document.addEventListener("click", (event) => {
        if (
            _portal &&
            !_portal.classList.contains("hidden") &&
            !_portal.contains(event.target) &&
            event.target !== _activeTrigger &&
            !_activeTrigger?.contains(event.target)
        ) {
            closePortal();
        }
    }, true); // capture phase so it runs before stopPropagation calls
}

// ─── Table click (toggle-menu trigger) ───────────────────────────────────────

async function handleTableClick(event) {
    const trigger = event.target.closest("[data-action='toggle-menu']");
    if (!trigger) return;

    event.stopPropagation();

    const productId = trigger.dataset.productId;
    const row = trigger.closest("tr");
    const status = row?.querySelector("[data-column='status']")?.textContent?.trim() || "";

    // Toggle: if same button clicked again, close
    if (!_portal?.classList.contains("hidden") && _activeTrigger === trigger) {
        closePortal();
        return;
    }

    openPortal(trigger, productId, status);
}

// ─── Portal click handler ────────────────────────────────────────────────────

async function handlePortalClick(event) {
    const btn = event.target.closest("[data-portal-action]");
    if (!btn) return;

    event.stopPropagation();
    closePortal();

    const action = btn.dataset.portalAction;
    const productId = btn.dataset.productId;
    if (!action || !productId) return;

    try {
        if (action === "edit") {
            await openEditProduct(productId);
            return;
        }

        if (action === "archive") {
            const confirmed = await showConfirmDialog({
                title: "Arsipkan Produk",
                message: `Arsipkan produk ${productId}? Produk yang diarsipkan tidak akan tampil di halaman publik.`,
                confirmText: "Arsipkan",
                cancelText: "Batal"
            });
            if (!confirmed) return;
            const result = await ProductService.archive(productId);
            showToast(result.message || "Produk diarsipkan.", "success");
            eventBus.emit(EVENTS.PRODUCT_UPDATED, result.data);
            return;
        }

        if (action === "status") {
            const status = btn.dataset.status;
            if (!status) return;
            const result = await ProductService.changeStatus(productId, status);
            showToast(result.message || "Status produk diperbarui.", "success");
            eventBus.emit(EVENTS.PRODUCT_UPDATED, result.data);
            return;
        }

        if (action === "restore") {
            const result = await ProductService.restore(productId);
            showToast(result.message || "Produk dipulihkan.", "success");
            eventBus.emit(EVENTS.PRODUCT_UPDATED, result.data);
            return;
        }

        if (action === "delete") {
            const confirmed = await showConfirmDialog({
                title: "Hapus Produk",
                message: `Hapus produk ${productId}? Data masih bisa dipulihkan dari backend.`,
                confirmText: "Hapus",
                cancelText: "Batal",
                danger: true
            });
            if (!confirmed) return;
            const result = await ProductService.remove(productId);
            showToast(result.message || "Produk dihapus.", "success");
            eventBus.emit(EVENTS.PRODUCT_DELETED, { productId });
        }
    } catch (error) {
        Debug.error("Product action failed", error);
        showToast(error.message || "Aksi produk gagal.", "error");
    }
}
