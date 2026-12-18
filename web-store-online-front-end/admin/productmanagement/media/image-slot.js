export function bindImageSlot(button, slot, { hasImage, openPreview, chooseImage }) {
    button.addEventListener("click", () => {
        if (hasImage(slot)) openPreview(slot);
        else chooseImage(slot);
    });
}
