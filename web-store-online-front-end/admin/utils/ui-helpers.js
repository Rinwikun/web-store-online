export function showLoading() {
    console.log("Loading...");
}

export function hideLoading() {
    console.log("Finished loading.");
}

export function showToast(message, type = "info") {
    const existing = document.getElementById("appToast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.id = "appToast";
    toast.className = [
        "fixed bottom-6 right-6 z-[80] max-w-sm px-4 py-3 rounded-lg shadow-lg text-sm font-medium",
        type === "success" ? "bg-primary text-on-primary" : "",
        type === "error" ? "bg-error text-on-error" : "",
        type !== "success" && type !== "error" ? "bg-inverse-surface text-inverse-on-surface" : ""
    ].join(" ").trim();
    toast.textContent = message;
    document.body.appendChild(toast);

    window.setTimeout(() => toast.remove(), 3200);
}

/**
 * Shows a confirmation popup (instead of native window.confirm/alert) and
 * resolves with the user's choice.
 *
 * @param {Object}  options
 * @param {string}  options.title       Dialog title
 * @param {string}  options.message     Body message
 * @param {string}  options.confirmText Label for the confirm button
 * @param {string}  options.cancelText  Label for the cancel button
 * @param {boolean} options.danger      Style the confirm button as destructive
 * @returns {Promise<boolean>} true when the user confirms
 */
export function showConfirmDialog(options = {}) {
    const {
        title = "Konfirmasi",
        message = "Yakin ingin melanjutkan aksi ini?",
        confirmText = "Ya, lanjutkan",
        cancelText = "Batal",
        danger = false
    } = options;

    return new Promise((resolve) => {
        const existing = document.getElementById("appConfirmDialog");
        if (existing) existing.remove();

        const overlay = document.createElement("div");
        overlay.id = "appConfirmDialog";
        overlay.className = [
            "fixed inset-0 z-[10000] flex items-center justify-center",
            "bg-black/50 backdrop-blur-sm p-4"
        ].join(" ");

        overlay.innerHTML = `
            <div class="w-full max-w-sm bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant overflow-hidden">
                <div class="px-6 pt-6 pb-4">
                    <h3 class="text-lg font-bold text-on-surface mb-2">${title}</h3>
                    <p class="text-sm text-on-surface-variant leading-relaxed">${message}</p>
                </div>
                <div class="px-6 py-4 flex justify-end gap-2 bg-surface-container-low/40 border-t border-outline-variant">
                    <button type="button" data-confirm-cancel
                        class="px-4 py-2 rounded-lg text-sm font-medium border border-outline text-on-surface hover:bg-surface-container transition-colors">
                        ${cancelText}
                    </button>
                    <button type="button" data-confirm-ok
                        class="px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${danger ? "bg-error hover:opacity-90" : "bg-primary hover:opacity-90"}">
                        ${confirmText}
                    </button>
                </div>
            </div>
        `;

        const close = (result) => {
            overlay.remove();
            document.removeEventListener("keydown", onKey);
            resolve(result);
        };

        const onKey = (event) => {
            if (event.key === "Escape") close(false);
        };

        overlay.addEventListener("click", (event) => {
            if (event.target === overlay) close(false);
        });
        overlay.querySelector("[data-confirm-cancel]").addEventListener("click", () => close(false));
        overlay.querySelector("[data-confirm-ok]").addEventListener("click", () => close(true));

        document.addEventListener("keydown", onKey);
        document.body.appendChild(overlay);
    });
}
