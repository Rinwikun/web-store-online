import { ProductService } from "../../services/product-service.js";
import { showToast } from "../../utils/ui-helpers.js";
import { Debug } from "../../core/debug.js";
import { getTableSnapshot } from "./table-controller.js";
import { exportProductsJson } from "../export/export-engine.js";

const formatNumber = (value) => Number(value || 0).toLocaleString("id-ID");

const formatDate = (iso) => {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("id-ID");
};

export function initializeDatabaseSettings() {
    const openBtn = document.getElementById("databaseSettingsBtn");
    const sqlBtn = document.getElementById("sqlConsoleBtn");
    const overlay = document.getElementById("databaseSettingsModal");
    const closeBtn = document.getElementById("closeDatabaseSettingsModal");
    const recheckBtn = document.getElementById("recheckDatabaseBtn");
    const backupBtn = document.getElementById("backupDatabaseBtn");

    if (!openBtn || !overlay) return;

    const open = async () => {
        overlay.classList.remove("hidden");
        overlay.classList.add("flex");
        await loadHealth();
    };

    const close = () => {
        overlay.classList.add("hidden");
        overlay.classList.remove("flex");
    };

    openBtn.addEventListener("click", open);
    sqlBtn?.addEventListener("click", open);
    closeBtn?.addEventListener("click", close);
    overlay.addEventListener("click", (event) => {
        if (event.target === overlay) close();
    });

    recheckBtn?.addEventListener("click", loadHealth);
    backupBtn?.addEventListener("click", () => {
        const snapshot = getTableSnapshot();
        exportProductsJson(snapshot.catalog, snapshot.categories);
        showToast("Backup JSON katalog aktif diunduh.", "success");
    });
}

async function loadHealth() {
    const statusEl = document.getElementById("dbSettingsStatus");
    const detailEl = document.getElementById("dbSettingsDetail");
    if (statusEl) statusEl.textContent = "Memeriksa...";

    try {
        const result = await ProductService.getDatabaseHealth();
        const data = result?.data || {};
        const summary = data.summary || {};
        const integrity = data.integrity || {};
        const snapshot = getTableSnapshot();

        if (statusEl) statusEl.textContent = "Terhubung";
        if (detailEl) {
            detailEl.innerHTML = `
                <div class="flex justify-between text-sm"><span>Produk aktif</span><b>${formatNumber(snapshot.catalog.length)}</b></div>
                <div class="flex justify-between text-sm"><span>Draft</span><b>${formatNumber(summary.totalDraft)}</b></div>
                <div class="flex justify-between text-sm"><span>Arsip</span><b>${formatNumber(summary.totalArchived)}</b></div>
                <div class="flex justify-between text-sm"><span>Terhapus</span><b>${formatNumber(summary.totalDeleted)}</b></div>
                <div class="flex justify-between text-sm"><span>Integrity</span><b>${integrity.score ?? 0}%</b></div>
                <div class="flex justify-between text-sm"><span>Last check</span><b>${formatDate(data.checkedAt)}</b></div>
            `;
        }
        Debug.success("Database settings loaded", data);
    } catch (error) {
        Debug.error("Database settings failed", error);
        if (statusEl) statusEl.textContent = "Tidak terhubung";
        if (detailEl) {
            detailEl.innerHTML = `<p class="text-sm text-error">${error.message || "Gagal memeriksa database."}</p>`;
        }
        showToast(error.message || "Gagal memeriksa database.", "error");
    }
}
