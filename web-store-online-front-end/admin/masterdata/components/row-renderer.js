import { Formatter } from "../../utils/formatter.js";

const escapeHtml = (value) =>
    String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

export function renderRow({
    product,
    context = {}
}) {
    const { categoryName = "-" } = context;
    const productId = escapeHtml(product.productId || product.internalId || "");
    const status = String(product.status || "DRAFT");
    const isArchived = status === "ARCHIVED";

    // Warna badge sesuai status produk
    const statusStyles = {
        DRAFT: "bg-surface-container text-on-surface-variant",
        READY: "bg-secondary-container text-on-secondary-container",
        PUBLISHED: "bg-primary-container text-on-primary-container",
        ARCHIVED: "bg-tertiary-container text-on-tertiary-container",
        TRASHED: "bg-error-container text-on-error-container",
    };
    const statusClass = statusStyles[status] || statusStyles.DRAFT;

    return `
        <tr class="hover:bg-surface-container-low/60 transition-colors" data-product-id="${productId}">

            <td data-column="image" class="px-4 py-2">
                <div class="w-12 h-12 rounded-lg bg-surface-container overflow-hidden flex items-center justify-center">
                    ${product.image || product.thumbnail
                        ? `<img src="${escapeHtml(product.image || product.thumbnail)}" alt="${escapeHtml(product.name)}" class="w-full h-full object-cover" onerror="this.remove()">`
                        : '<span class="material-symbols-outlined text-on-surface-variant text-[20px]">image</span>'}
                </div>
            </td>

            <td data-column="productName" class="px-4 py-3 font-medium text-on-surface text-sm">
                ${escapeHtml(product.name)}
            </td>

            <td data-column="internalId" class="px-4 py-3 text-xs text-on-surface-variant font-mono">
                ${productId}
            </td>

            <td data-column="category" class="px-4 py-3 text-sm text-on-surface-variant">
                ${escapeHtml(categoryName)}
            </td>

            <td data-column="purchasePrice" class="px-4 py-3 text-sm text-on-surface bg-surface-container/40">
                ${Formatter.currency(product.purchasePrice)}
            </td>

            <td data-column="sellingPrice" class="px-4 py-3 text-sm text-on-surface">
                ${Formatter.currency(product.sellingPrice)}
            </td>

            <td data-column="offerPrice" class="px-4 py-3 text-sm text-on-surface bg-surface-container/40">
                ${Formatter.currency(product.offerPrice)}
            </td>

            <td data-column="minimumOfferPrice" class="px-4 py-3 text-sm text-on-surface">
                ${Formatter.currency(product.minimumOfferPrice)}
            </td>

            <td data-column="stock" class="px-4 py-3 text-sm text-on-surface">
                ${escapeHtml(product.stock)}
            </td>

            <td data-column="status" class="px-4 py-3">
                <span class="status-badge text-xs font-bold uppercase tracking-wide px-2 py-0.5 rounded ${statusClass}">
                    ${escapeHtml(status)}
                </span>
            </td>

            <td data-column="actions" class="px-4 py-3">
                <button
                    type="button"
                    class="action-menu-button p-2 rounded-lg hover:bg-surface-container text-on-surface-variant transition-colors"
                    data-action="toggle-menu"
                    data-product-id="${productId}"
                    title="Actions">
                    <span class="material-symbols-outlined">more_vert</span>
                </button>
            </td>

        </tr>
    `;
}
