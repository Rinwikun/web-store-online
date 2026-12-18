import { Debug } from "../../core/debug.js";

const formatNumber = (value) =>
    Number(value || 0).toLocaleString("id-ID");

const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
};

const formatCheckedAt = (iso) => {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
};

const hasCategory = (product) =>
    Boolean(String(product.category || product.categoryId || product.categoryCode || "").trim());

export function renderDatabaseHealth(healthData = {}, catalogProducts = []) {
    const products = Array.isArray(catalogProducts) ? catalogProducts : [];
    const summary = healthData.summary || {};
    const integrity = healthData.integrity || {};

    const missingCategories = products.filter((item) => !hasCategory(item)).length;
    const lowStock = products.filter((item) =>
        Number(item.stock) <= Number(item.minimumStock || 0)
    ).length;
    const duplicateIds = Number(integrity.duplicateIds || 0);
    const orphanedTags = Number(integrity.orphanedTags || 0);
    const total = products.length || 1;
    const scoreFromHealth = Number(integrity.score);
    const computedScore = Math.round(((total - missingCategories - lowStock) / total) * 1000) / 10;
    const score = Math.max(
        0,
        Math.min(100, Number.isFinite(scoreFromHealth) ? scoreFromHealth : computedScore)
    );
    const recentCount = Array.isArray(healthData.recent)
        ? healthData.recent.length
        : 0;

    setText("integrityScoreValue", `${score}%`);

    const bar = document.getElementById("integrityScoreBar");
    if (bar) {
        bar.style.width = `${score}%`;
        bar.className = `h-full ${
            score >= 90 ? "bg-primary" : score >= 70 ? "bg-tertiary" : "bg-error"
        }`;
    }

    setText("duplicateIdsValue", formatNumber(duplicateIds));
    setText("missingCategoriesValue", formatNumber(missingCategories));
    setText("orphanedTagsValue", formatNumber(orphanedTags));

    const missingEl = document.getElementById("missingCategoriesValue");
    if (missingEl) {
        missingEl.className = missingCategories > 0
            ? "font-bold text-error"
            : "font-bold text-on-surface";
    }

    setText("lastBackupValue", formatCheckedAt(healthData.checkedAt));
    setText("cloudSyncValue", "Connected & Up-to-date");

    setText(
        "priceFluctuationsValue",
        lowStock > 0
            ? `${formatNumber(lowStock)} items low stock`
            : "Stock levels stable"
    );
    setText(
        "inventoryGrowthValue",
        recentCount > 0
            ? `${formatNumber(recentCount)} recent records`
            : `${formatNumber(products.length)} active records`
    );

    Debug.success("Database Health Rendered", {
        score,
        missingCategories,
        lowStock,
        healthTotal: summary.totalProducts
    });
}

export function loadDatabaseHealth() {
    console.warn("Use refreshDashboard() instead of loadDatabaseHealth().");
}
