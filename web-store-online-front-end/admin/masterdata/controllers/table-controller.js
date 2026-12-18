import { ProductService } from "../../services/product-service.js";
import { CategoryService } from "../../services/category-service.js";
import { renderTable } from "../components/table.js";
import { searchProducts } from "../search/search-engine.js";
import { AppState } from "../../core/app-state.js";
import { filterByCategory } from "../filter/filter-engine.js";
import { renderCategoryFilter } from "../components/category-filter.js";
import { Debug } from "../../core/debug.js";
import { sortProducts } from "../sort/sort-engine.js";
import { paginateProducts } from "../pagination/pagination-engine.js";
import { renderPagination } from "../pagination/pagination-renderer.js";
import { refreshDashboard } from "./dashboard-controller.js";

// ─── Module-level cache ───────────────────────────────────────────────────────
// Raw data fetched from API. Re-used for every sort/filter/page change.
// Only replaced when forceReload=true (explicit Refresh button or CRUD events).
let _cachedProducts = [];
let _cachedCategories = [];
let _cacheLoaded = false;

/** Returns the latest fetched catalog + categories (for export / backup). */
export function getTableSnapshot() {
    return { catalog: _cachedProducts, categories: _cachedCategories };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const safeArray = (value) => {
    if (Array.isArray(value)) return value;
    if (value && Array.isArray(value.data)) return value.data;
    if (value && Array.isArray(value.items)) return value.items;
    if (value && Array.isArray(value.products)) return value.products;
    return [];
};

const extractDataArray = (serviceResponse) => {
    if (!serviceResponse) return [];
    if (Array.isArray(serviceResponse)) return serviceResponse;
    if (serviceResponse.success && Array.isArray(serviceResponse.data)) return serviceResponse.data;
    if (Array.isArray(serviceResponse.data)) return serviceResponse.data;
    if (Array.isArray(serviceResponse.items)) return serviceResponse.items;
    return [];
};

// ─── Core pipeline (shared by both reload and local refresh) ──────────────────

function applyFiltersAndRender() {
    let products = [..._cachedProducts];

    products = searchProducts(products, AppState.searchKeyword);
    products = filterByCategory(products, AppState.selectedCategory);
    products = sortProducts(products, AppState.sortMode);

    Debug.info("Sort Mode", AppState.sortMode);

    const pagination = paginateProducts(products, AppState.currentPage, AppState.pageSize);

    renderTable(pagination.items, _cachedCategories);
    renderPagination(pagination);
    AppState.totalPages = pagination.totalPages;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * refreshTable(forceReload)
 *
 * forceReload = true  → fetch fresh data from API (used by Refresh button & CRUD events)
 * forceReload = false → reuse cached data, just re-run filters/sort/pagination (fast)
 *
 * On first call (cache empty) always fetches regardless of forceReload.
 */
export async function refreshTable(forceReload = false) {
    const needsFetch = forceReload || !_cacheLoaded;

    if (needsFetch) {
        setLoading(true);
    }

    try {
        if (needsFetch) {
            const productsResponse = await ProductService.getAll({ page: 1, limit: 5000 });
            _cachedProducts = safeArray(extractDataArray(productsResponse));
            Debug.info("Products Loaded (API)", _cachedProducts.length);

            const categoriesResponse = await CategoryService.getAll();
            _cachedCategories = extractDataArray(categoriesResponse);
            Debug.info("Categories Loaded (API)", _cachedCategories.length);

            _cacheLoaded = true;
            renderCategoryFilter(_cachedCategories);
            Debug.success("Category Filter Rendered");

            // Dashboard only refreshed on real API reload (not on local filter changes)
            try {
                await refreshDashboard(_cachedProducts);
            } catch (dashboardError) {
                Debug.warning("Dashboard health skipped", dashboardError);
            }
        }

        applyFiltersAndRender();

    } catch (error) {
        console.error(error);
        showError(error);
    } finally {
        if (needsFetch) {
            setLoading(false);
        }
    }
}

/**
 * hardRefresh — always re-fetches from API. Called by Refresh button and CRUD events.
 */
export async function hardRefresh() {
    await refreshTable(true);
}

export async function initializeTable() {
    await refreshTable(true);
}

export async function reloadTable() {
    await refreshTable(true);
}

// ─── Loading & error states ───────────────────────────────────────────────────

function setLoading(isLoading) {
    const loading = document.getElementById("tableLoading");
    const tbody = document.querySelector("#productTableBody");
    if (!tbody) return;

    if (isLoading && loading) {
        loading.classList.remove("hidden");
        return;
    }
    if (!isLoading && loading) {
        loading.classList.add("hidden");
    }
    if (isLoading && !loading) {
        tbody.innerHTML = `
            <tr>
                <td colspan="11" class="text-center py-10">Memuat data...</td>
            </tr>
        `;
    }
}

function showError(error) {
    const loading = document.getElementById("tableLoading");
    if (loading) loading.classList.add("hidden");
    const tbody = document.querySelector("#productTableBody");
    const message = error?.message || String(error || "Unknown error");
    tbody.innerHTML = `
        <tr>
            <td colspan="11" class="text-center py-16">
                <span class="material-symbols-outlined text-error text-6xl">error</span>
                <div class="mt-3 font-bold text-on-surface">Gagal memuat data.</div>
                <div class="mt-1 text-xs text-on-surface-variant opacity-80">${message}</div>
            </td>
        </tr>
    `;
}
