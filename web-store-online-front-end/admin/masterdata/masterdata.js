import { initializeTable, refreshTable, hardRefresh } from "./controllers/table-controller.js";
import { initializeToolbar } from "./controllers/toolbar-controller.js";
import { initializePagination } from "./pagination/pagination-controller.js";
import { initializeCreateProduct } from "./controllers/create-product-controller.js";
import { initializeActions } from "./controllers/actions-controller.js";
import { eventBus } from "../core/event-bus.js";
import { EVENTS } from "../core/events.js";
import autoRefreshManager from "../utils/auto-refresh.js";

document.querySelectorAll("[data-path]").forEach((link) => {
    const key = link.dataset.path;
    if (window.PATH?.[key]) {
        link.href = window.PATH[key];
    }
});

function setupSearchToggle() {
    const searchWrapper = document.getElementById("searchWrapper");
    const searchInput = document.getElementById("searchInput");
    const toggleSearchBtn = document.getElementById("toggleSearchBtn");

    if (!searchWrapper || !searchInput || !toggleSearchBtn) {
        return;
    }

    toggleSearchBtn.addEventListener("click", () => {
        searchInput.classList.toggle("hidden");
        searchWrapper.classList.toggle("border");
        searchWrapper.classList.toggle("border-outline");
        searchWrapper.classList.toggle("px-3");
        searchWrapper.classList.toggle("py-1");
        searchWrapper.classList.toggle("bg-surface");

        if (!searchInput.classList.contains("hidden")) {
            searchInput.focus();
        }
    });
}

async function initializePage() {
    initializeToolbar();
    initializePagination();
    initializeCreateProduct();
    initializeActions();
    setupSearchToggle();
    initializeHealthPanelToggle();

    // Initialize auto-refresh for products page
    autoRefreshManager.initialize('products', async () => {
        await hardRefresh();
    }, {
        pollInterval: 10000, // 10 seconds
        enabled: true
    });

    eventBus.on(EVENTS.PRODUCT_CREATED, async () => {
        await hardRefresh();
    });
    eventBus.on(EVENTS.PRODUCT_UPDATED, async () => {
        await hardRefresh();
    });
    eventBus.on(EVENTS.PRODUCT_DELETED, async () => {
        await hardRefresh();
    });

    await initializeTable();
}

document.addEventListener("DOMContentLoaded", initializePage);

function initializeHealthPanelToggle() {
    const panel       = document.getElementById("healthPanel");
    const hideBtn     = document.getElementById("toggleHealthPanelBtn");
    const showBtn     = document.getElementById("showHealthPanelBtn");

    if (!panel || !hideBtn || !showBtn) return;

    const STORAGE_KEY = "masterdata.healthPanel.hidden";
    const savedHidden = localStorage.getItem(STORAGE_KEY) === "true";
    if (savedHidden) applyHidden(true);

    // Hide button (inside panel header)
    hideBtn.addEventListener("click", () => {
        applyHidden(true);
        localStorage.setItem(STORAGE_KEY, "true");
    });

    // Show button (in top navbar, far right)
    showBtn.addEventListener("click", () => {
        applyHidden(false);
        localStorage.setItem(STORAGE_KEY, "false");
    });

    function applyHidden(hide) {
        if (hide) {
            panel.classList.add("hidden");
            // xl:block bisa menimpa hidden di layar lebar, ikut dilepas
            panel.classList.remove("xl:block");
            // Switch show button from hidden to flex
            showBtn.classList.remove("hidden");
            showBtn.classList.add("flex");
        } else {
            panel.classList.remove("hidden");
            showBtn.classList.add("hidden");
            showBtn.classList.remove("flex");
        }
    }
}