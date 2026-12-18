
import { AppState } from "../../core/app-state.js";
import { refreshTable } from "../controllers/table-controller.js";

export function renderPagination(info) {

    renderInfo(info);

    renderButtons(info);

    renderNumbers(info);


}
function renderInfo(info) {

    const label =
        document.querySelector("#paginationInfo");

    if (!label) {

        return;

    }

    const start =

        info.totalItems === 0

            ? 0

            : (info.currentPage - 1)
                * AppState.pageSize + 1;

    const end =

        Math.min(

            info.currentPage
                * AppState.pageSize,

            info.totalItems

        );

    label.innerHTML =

        `Showing <b>${start}</b> - <b>${end}</b> of <b>${info.totalItems}</b> records`;

}
function renderButtons(info) {

    document.querySelector("#firstPageButton").disabled =
        info.currentPage === 1;

    document.querySelector("#previousPageButton").disabled =
        info.currentPage === 1;

    document.querySelector("#nextPageButton").disabled =
        info.currentPage === info.totalPages;

    document.querySelector("#lastPageButton").disabled =
        info.currentPage === info.totalPages;

}
function renderNumbers(info) {

    const container =
        document.querySelector("#pageNumbers");

    if (!container) {

        return;

    }

    container.innerHTML = "";

    for (

        let page = 1;

        page <= info.totalPages;

        page++

    ) {

        const button =
            document.createElement("button");

        button.textContent = page;

        button.className =
            "w-8 h-8 rounded";

        if (

            page === info.currentPage

        ) {

            button.classList.add(

                "bg-primary",

                "text-on-primary"

            );

        }

        button.addEventListener(

            "click",

            () => {

                AppState.currentPage =
                    page;

                refreshTable();

            }

        );

        container.appendChild(button);

    }

}