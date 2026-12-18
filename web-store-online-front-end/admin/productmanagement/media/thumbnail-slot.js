import { bindImageSlot } from "./image-slot.js";

export function bindThumbnailSlot(button, handlers) {
    bindImageSlot(button, "thumbnail", handlers);
}
