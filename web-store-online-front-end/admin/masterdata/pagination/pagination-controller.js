import { AppState } from "../../core/app-state.js";
import { refreshTable } from "../controllers/table-controller.js";

export function initializePagination() {

    initializeRowsPerPage();

    initializeButtons();

}
function initializeRowsPerPage() {

    const select =
        document.querySelector("#pageSizeSelect");

    if (!select) {

        return;

    }

    select.value = AppState.pageSize;

    select.addEventListener(

        "change",

        async event => {

            AppState.pageSize =
                Number(event.target.value);

            AppState.currentPage = 1;

            await refreshTable();

        }

    );

}
function initializeButtons() {

    document.querySelector("#firstPageButton")
        ?.addEventListener("click", async () => {

            AppState.currentPage = 1;

            await refreshTable();

        });

    document.querySelector("#previousPageButton")
        ?.addEventListener("click", async () => {

            if (AppState.currentPage > 1) {

                AppState.currentPage--;

                await refreshTable();

            }

        });

    document.querySelector("#nextPageButton")
        ?.addEventListener("click", async () => {

            if (AppState.currentPage < AppState.totalPages) {
                AppState.currentPage++;
                await refreshTable();
            }

        });

    document.querySelector("#lastPageButton")
        ?.addEventListener("click", async () => {

            AppState.currentPage = AppState.totalPages || 1;
            await refreshTable();

        });

}