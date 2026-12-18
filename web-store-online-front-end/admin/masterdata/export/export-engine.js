import { TABLE_COLUMNS } from "../config/table-columns.js";
import { getVisibleColumns } from "../components/column-picker.js";
import { Formatter } from "../../utils/formatter.js";

const csvColumns = TABLE_COLUMNS.filter((column) =>
    column.key !== "image" && column.key !== "actions"
);

const escapeCsv = (value) => {
    const text = String(value ?? "");
    if (/[",\n]/.test(text)) {
        return `"${text.replaceAll('"', '""')}"`;
    }
    return text;
};

const downloadFile = (filename, content, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
};

const stamp = () => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
};

const resolveCategoryName = (product, categories = []) => {
    const match = categories.find((category) =>
        category.id === product.category || category.id === product.categoryId
    );
    return match?.name || product.category || product.categoryId || "";
};

const toExportRow = (product, categories) => ({
    productName: product.name || "",
    internalId: product.productId || product.internalId || "",
    sku: product.sku || "",
    category: resolveCategoryName(product, categories),
    purchasePrice: product.purchasePrice ?? 0,
    sellingPrice: product.sellingPrice ?? 0,
    offerPrice: product.offerPrice ?? 0,
    minimumOfferPrice: product.minimumOfferPrice ?? 0,
    stock: product.stock ?? 0,
    status: product.status || "",
    description: product.description || ""
});

export function exportProductsCsv(products = [], categories = []) {
    const visible = new Set(getVisibleColumns());
    const columns = csvColumns.filter((column) => visible.has(column.key));
    const header = columns.map((column) => escapeCsv(column.label)).join(",");
    const lines = products.map((product) => {
        const row = toExportRow(product, categories);
        return columns.map((column) => {
            const value = row[column.key];
            if (["purchasePrice", "sellingPrice", "offerPrice", "minimumOfferPrice"].includes(column.key)) {
                return escapeCsv(Formatter.currency(value));
            }
            return escapeCsv(value);
        }).join(",");
    });

    downloadFile(
        `master-products-${stamp()}.csv`,
        `\uFEFF${[header, ...lines].join("\n")}`,
        "text/csv;charset=utf-8;"
    );
}

export function exportProductsJson(products = [], categories = []) {
    const payload = products.map((product) => toExportRow(product, categories));
    downloadFile(
        `master-products-${stamp()}.json`,
        JSON.stringify(payload, null, 2),
        "application/json"
    );
}
