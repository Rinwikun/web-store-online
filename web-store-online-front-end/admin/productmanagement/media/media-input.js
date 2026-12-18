export function createMediaInputController(input, onFilesSelected) {
    let pendingSlot = "";

    function choose(slot = "") {
        pendingSlot = slot;
        input.dataset.slot = slot;
        input.accept = slot === "video"
            ? "video/mp4,video/webm,video/quicktime"
            : slot
                ? "image/jpeg,image/png,image/webp,image/gif"
                : "image/*,video/mp4,video/webm,video/quicktime";
        input.value = "";
        input.click();
    }

    input.addEventListener("change", (event) => {
        const targetSlot = pendingSlot || input.dataset.slot || "";
        const files = event.target.files;
        if (files?.length) onFilesSelected(files, targetSlot);
        pendingSlot = "";
        delete input.dataset.slot;
    });

    return { choose };
}
