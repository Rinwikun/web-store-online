import { AppState } from "../../core/app-state.js";

export function renderCategoryFilter(categories) {

    const select =
        document.querySelector("#categoryFilter");

    if (!select) {

        return;

    }

    const currentValue =
        AppState.selectedCategory;

    select.innerHTML = "";

    select.insertAdjacentHTML(

        "beforeend",

        `
        <option value="">
            Semua Kategori
        </option>
        `

    );

    categories.forEach(category => {

        select.insertAdjacentHTML(

            "beforeend",

            `
            <option value="${category.id}">
                ${category.name}
            </option>
            `

        );

    });

    select.value = currentValue;

}