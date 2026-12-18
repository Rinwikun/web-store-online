import { AppState } from "../../core/app-state.js";
import { refreshTable, hardRefresh, getTableSnapshot } from "./table-controller.js";
import { ProductService } from "../../services/product-service.js";
import { showToast } from "../../utils/ui-helpers.js";
import { eventBus } from "../../core/event-bus.js";
import { EVENTS } from "../../core/events.js";
import { Debug } from "../../core/debug.js";
import { exportProductsCsv, exportProductsJson } from "../export/export-engine.js";
import { renderColumnPicker, setVisibleColumns, applyColumnVisibility } from "../components/column-picker.js";
import { initializeDatabaseSettings } from "./database-settings-controller.js";

export function initializeToolbar() {
    initializeRefreshButton();
    initializeSearch();
    initializeHeaderSearch();
    initializeCategoryFilter();
    initializeSort();
    initializeImport();
    initializeExportButton();
    initializeColumnPicker();
    initializeDatabaseSettings();
}

function initializeRefreshButton() {
    const button = document.querySelector("#refreshButton");
    const icon   = button?.querySelector(".material-symbols-outlined");

    if (!button) return;

    button.addEventListener("click", async () => {
        button.disabled = true;
        icon?.classList.add("animate-spin");
        try {
            await hardRefresh();
        } finally {
            button.disabled = false;
            icon?.classList.remove("animate-spin");
        }
    });
}
function initializeSearch() {

    const input =
        document.querySelector("#searchInput");

    if (!input) {

        return;

    }

    input.addEventListener("input", async event => {

        AppState.searchKeyword =
            event.target.value;
        AppState.currentPage = 1;

        await refreshTable();

    });

}
function initializeCategoryFilter() {

    const select =
        document.querySelector("#categoryFilter");

    if (!select) {

        return;

    }

    select.addEventListener("change", async event => {

        AppState.selectedCategory =
            event.target.value;
        AppState.currentPage = 1;

        await refreshTable();

    });

}
function initializeSort() {

    const select =
        document.querySelector("#sortSelect");

    if (!select) {

        return;

    }

    select.addEventListener(

        "change",

        async event => {

            AppState.sortMode =
                event.target.value;

            await refreshTable();

        }

    );

}

function initializeHeaderSearch() {
    const input = document.querySelector("#headerSearchInput");
    if (!input) return;

    input.addEventListener("input", async (event) => {
        AppState.searchKeyword = event.target.value;
        AppState.currentPage = 1;
        await refreshTable();
    });
}

function initializeImport() {
    const button = document.getElementById("importDataBtn");
    const fileInput = document.getElementById("importDataFile");
    if (!button || !fileInput) return;

    button.addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", async (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        try {
            const text = await file.text();
            const parsed = JSON.parse(text);
            const items = Array.isArray(parsed)
                ? parsed
                : Array.isArray(parsed.data)
                    ? parsed.data
                    : [];

            if (!items.length) {
                showToast("File JSON tidak berisi daftar produk.", "error");
                return;
            }

            let created = 0;
            for (const item of items) {
                await ProductService.create(item);
                created += 1;
            }

            showToast(`${created} produk berhasil diimpor.`, "success");
            eventBus.emit(EVENTS.PRODUCT_CREATED);
        } catch (error) {
            Debug.error("Import Data Failed", error);
            showToast(error.message || "Gagal mengimpor data.", "error");
        }
    });
}

// ─── Export Button ────────────────────────────────────────────────────────────

function initializeExportButton() {
    const exportBtn = document.getElementById("exportButton");
    const dropdown  = document.getElementById("exportDropdown");
    const csvBtn    = document.getElementById("exportCsvBtn");
    const jsonBtn   = document.getElementById("exportJsonBtn");

    if (!exportBtn || !dropdown) return;

    // Toggle dropdown
    exportBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = !dropdown.classList.contains("hidden");
        closeAllPanels();
        if (!isOpen) dropdown.classList.remove("hidden");
    });

    csvBtn?.addEventListener("click", () => {
        dropdown.classList.add("hidden");
        const { catalog, categories } = getTableSnapshot();
        if (!catalog.length) {
            showToast("Tidak ada data untuk diekspor.", "error");
            return;
        }
        exportProductsCsv(catalog, categories);
        showToast("File CSV berhasil diunduh.", "success");
    });

    jsonBtn?.addEventListener("click", () => {
        dropdown.classList.add("hidden");
        const { catalog, categories } = getTableSnapshot();
        if (!catalog.length) {
            showToast("Tidak ada data untuk diekspor.", "error");
            return;
        }
        exportProductsJson(catalog, categories);
        showToast("File JSON berhasil diunduh.", "success");
    });
}

// ─── Column Picker ────────────────────────────────────────────────────────────

function initializeColumnPicker() {
    const pickerBtn = document.getElementById("columnPickerButton");
    const panel     = document.getElementById("columnPickerPanel");
    const list      = document.getElementById("columnPickerList");

    if (!pickerBtn || !panel || !list) return;

    // Render checkboxes and apply saved visibility on page load
    renderColumnPicker();
    applyColumnVisibility();

    // Toggle panel
    pickerBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = !panel.classList.contains("hidden");
        closeAllPanels();
        if (!isOpen) panel.classList.remove("hidden");
    });

    // React to checkbox changes immediately
    list.addEventListener("change", (event) => {
        const checkbox = event.target.closest("input[type='checkbox'][data-column-key]");
        if (!checkbox) return;

        const checked = Array.from(
            list.querySelectorAll("input[type='checkbox'][data-column-key]:checked")
        ).map((el) => el.dataset.columnKey);

        setVisibleColumns(checked);
    });
}

// ─── Shared: close all floating panels when clicking outside ─────────────────

function closeAllPanels() {
    document.getElementById("exportDropdown")?.classList.add("hidden");
    document.getElementById("columnPickerPanel")?.classList.add("hidden");
}

document.addEventListener("click", closeAllPanels);
