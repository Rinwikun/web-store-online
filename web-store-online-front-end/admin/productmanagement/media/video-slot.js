export function bindVideoSlot(button, { hasVideo, openPreview, chooseVideo }) {
    button.addEventListener("click", () => {
        if (hasVideo()) openPreview();
        else chooseVideo();
    });
}
