import { renderRow } from "./row-renderer.js";
import { AppState } from "../../core/app-state.js";
import { Debug } from "../../core/debug.js";

export function renderTable(products, categories) {
    const tbody = document.querySelector("#productTableBody");

    if (!tbody) {
        console.error("productTableBody tidak ditemukan");
        return;
    }

    tbody.innerHTML = "";

    const categoryMap = new Map();

    categories.forEach(category => {
        // Support both old JSON format (id) and new API format (categoryId)
        const key = category.categoryId || category.id;
        if (key) categoryMap.set(key, category.name);
    });

    Debug.info(
        "Category Map",
        categoryMap
    );

    products.forEach(product => {

        const categoryName =
            categoryMap.get(product.category) ?? "-";

        tbody.insertAdjacentHTML(

            "beforeend",

            renderRow({

                product,

                context: {

                    categoryName

                }

            })

        );
        Debug.info(
            "Current Product",
            product
        );

        Debug.info(
            "Product Category",
            product.category
        );

        Debug.info(
            "Mapped Category",
            categoryMap.get(product.category)
        );

    });

}