import { Debug } from "../../core/debug.js";

const formatNumber = (value) =>
    Number(value || 0).toLocaleString("id-ID");

const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
};

const hasCategory = (product) =>
    Boolean(String(product.category || product.categoryId || product.categoryCode || "").trim());

/**
 * Stats must follow the same catalog the table uses,
 * not every document in Mongo including soft-deleted ones.
 */
export function renderStatistics(healthData = {}, catalogProducts = []) {
    const products = Array.isArray(catalogProducts) ? catalogProducts : [];
    const summary = healthData.summary || {};
    const integrity = healthData.integrity || {};

    const total = products.length;
    const published = products.filter((item) => item.status === "PUBLISHED").length;
    const uncategorized = products.filter((item) => !hasCategory(item)).length;
    const needReview = products.filter((item) =>
        item.status === "DRAFT" || item.status === "ARCHIVED" || !hasCategory(item)
    ).length;
    const score = Number(integrity.score ?? 100);

    setText("totalProductsValue", formatNumber(total));
    setText(
        "totalProductsHint",
        published > 0 ? `${formatNumber(published)} published` : `${formatNumber(total)} aktif`
    );

    setText("databaseSizeValue", formatNumber(total));
    setText("databaseSizeHint", "dokumen aktif");

    setText("uncategorizedValue", formatNumber(uncategorized));
    setText(
        "uncategorizedHint",
        uncategorized > 0 ? "Action Needed" : "Clear"
    );

    const uncategorizedHint = document.getElementById("uncategorizedHint");
    if (uncategorizedHint) {
        uncategorizedHint.className = uncategorized > 0
            ? "text-xs text-error font-bold"
            : "text-xs text-primary font-bold";
    }

    setText("needReviewValue", formatNumber(needReview));
    setText(
        "needReviewHint",
        needReview > 0 ? "Flagged" : "Clear"
    );

    Debug.success("Statistics Rendered", {
        total,
        published,
        uncategorized,
        needReview,
        healthTotal: summary.totalProducts
    });
}

export function loadStatistics() {
    console.warn("Use refreshDashboard() instead of loadStatistics().");
}
