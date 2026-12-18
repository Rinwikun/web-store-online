import { TABLE_COLUMNS, COLUMN_STORAGE_KEY } from "../config/table-columns.js";

const requiredColumns = TABLE_COLUMNS
    .filter((column) => !column.toggleable)
    .map((column) => column.key);

const allKeys = TABLE_COLUMNS.map((column) => column.key);

export function getVisibleColumns() {
    try {
        const saved = JSON.parse(localStorage.getItem(COLUMN_STORAGE_KEY) || "null");
        if (Array.isArray(saved) && saved.length) {
            return allKeys.filter((key) => saved.includes(key) || requiredColumns.includes(key));
        }
    } catch (_error) {
        /* use defaults */
    }
    return [...allKeys];
}

export function setVisibleColumns(keys) {
    const next = allKeys.filter((key) => keys.includes(key) || requiredColumns.includes(key));
    localStorage.setItem(COLUMN_STORAGE_KEY, JSON.stringify(next));
    applyColumnVisibility(next);
    return next;
}

export function applyColumnVisibility(keys = getVisibleColumns()) {
    const visible = new Set(keys);
    document.querySelectorAll("[data-column]").forEach((cell) => {
        const key = cell.getAttribute("data-column");
        cell.classList.toggle("hidden", Boolean(key) && !visible.has(key));
    });
}

export function renderColumnPicker() {
    const list = document.getElementById("columnPickerList");
    if (!list) return;

    const visible = new Set(getVisibleColumns());
    list.innerHTML = TABLE_COLUMNS.map((column) => `
        <label class="flex items-center gap-2 px-3 py-2 text-sm hover:bg-surface-container cursor-pointer ${column.toggleable ? "" : "opacity-60"}">
            <input
                type="checkbox"
                class="rounded border-outline-variant text-primary focus:ring-primary"
                data-column-key="${column.key}"
                ${visible.has(column.key) ? "checked" : ""}
                ${column.toggleable ? "" : "disabled"}
            />
            <span>${column.label}</span>
        </label>
    `).join("");
}
