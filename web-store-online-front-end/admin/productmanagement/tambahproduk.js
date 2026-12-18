import { ProductService } from "../services/product-service.js";
import { CategoryService } from "../services/category-service.js";
import { createMediaInputController } from "./media/media-input.js";
import { createSlotInputController } from "./media/slot-input.js";
import { bindDropZone } from "./media/drop-zone.js";
import { bindVideoSlot } from "./media/video-slot.js";
import { bindThumbnailSlot } from "./media/thumbnail-slot.js";
import { bindGallery0Slot } from "./media/gallery0-slot.js";
import { bindGallery1Slot } from "./media/gallery1-slot.js";

const form = document.getElementById("add-product-form");
const dropZone = document.getElementById("drop-zone");
const mediaInput = document.getElementById("mediaInput");
const formError = document.getElementById("formError");
const submitBtn = document.getElementById("submitBtn");
const videoModal = document.getElementById("videoPreviewModal");
const videoPreview = document.getElementById("productVideoPreview");
const imageModal = document.getElementById("imagePreviewModal");
const imagePreview = document.getElementById("productImagePreview");
let activeImageSlot = "thumbnail";
const params = new URLSearchParams(window.location.search);
const editingId = params.get("edit");
const media = { video: null, thumbnail: null, gallery: [null, null], videoUrl: "", galleryUrls: [null, null] };
const MEDIA_DEBUG_ENABLED = true;
let debugPopupTimer;

const escapeHtml = (value) => String(value || "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const LOCAL_API_ORIGIN = ['localhost', '127.0.0.1'].includes(window.location.hostname) ? `http://${window.location.hostname}:5000` : window.location.origin;
const resolveUrl = (path) => path && (/^(https?:|blob:)/.test(path) ? path : `${LOCAL_API_ORIGIN}/${String(path).replace(/^\//, "")}`);
const field = (name) => form.querySelector(`[name="${name}"]`);

function mediaDebugState() {
    return {
        activeImageSlot,
        inputSlot: mediaInput.dataset.slot || "(none)",
        video: media.video?.name || media.videoUrl || null,
        thumbnail: media.thumbnail?.name || media.thumbnailUrl || null,
        gallery0: media.gallery[0]?.name || media.galleryUrls[0] || null,
        gallery1: media.gallery[1]?.name || media.galleryUrls[1] || null
    };
}

function debugMedia(action, details = {}) {
    if (!MEDIA_DEBUG_ENABLED) return;
    const payload = { action, ...details, media: mediaDebugState() };
    console.groupCollapsed(`[Product media debug] ${action}`);
    console.table(payload.media);
    console.log("Details:", details);
    console.groupEnd();

    let popup = document.getElementById("mediaDebugPopup");
    if (!popup) {
        popup = document.createElement("div");
        popup.id = "mediaDebugPopup";
        popup.className = "fixed right-4 bottom-4 z-[200] max-w-sm rounded-lg bg-on-surface text-inverse-on-surface shadow-xl px-4 py-3 text-xs leading-relaxed";
        document.body.appendChild(popup);
    }
    popup.textContent = `[DEBUG] ${action} | target: ${details.slot || details.targetSlot || "-"} | input: ${payload.media.inputSlot} | active: ${payload.media.activeImageSlot}`;
    popup.classList.remove("hidden");
    clearTimeout(debugPopupTimer);
    debugPopupTimer = setTimeout(() => popup.classList.add("hidden"), 3500);
}

document.querySelectorAll("[data-path]").forEach((link) => {
    if (window.PATH?.[link.dataset.path]) link.href = window.PATH[link.dataset.path];
});

let categoriesCache = [];

async function loadCategories(selected = "") {
    const select = document.getElementById("category");
    select.innerHTML = '<option value="">Pilih Kategori (opsional)</option>';
    try {
        const categories = await CategoryService.getAll();
        categoriesCache = Array.isArray(categories) ? categories : [];
        categoriesCache.forEach((category) => {
            const option = new Option(category.name, category.categoryId || category.id || "");
            select.add(option);
        });
        select.value = selected;
        renderDynamicSpecs(selected);
    } catch { select.innerHTML = '<option value="">Tidak dapat memuat kategori</option>'; }
}

// ── Spesifikasi Produk (dinamis sesuai filterSchema kategori) ───────────────
const specsContainer = document.getElementById("dynamicSpecsContainer");
const specEmptyHint = document.getElementById("specEmptyHint");

/** Render field spesifikasi sesuai filterSchema kategori yang dipilih. */
function renderDynamicSpecs(categoryId, savedSpecs = []) {
    specsContainer.innerHTML = "";
    const category = categoriesCache.find(
        (c) => (c.categoryId || c.id) === categoryId
    );
    const schema = Array.isArray(category?.filterSchema) ? category.filterSchema : [];

    if (!schema.length) {
        specEmptyHint.textContent = categoryId
            ? "Kategori ini belum punya spesifikasi yang dikonfigurasi (atur di halaman Kategori)."
            : "Pilih kategori dulu untuk melihat spesifikasi yang relevan.";
        specEmptyHint.classList.remove("hidden");
        return;
    }

    specEmptyHint.classList.add("hidden");
    schema.forEach((spec) => {
        const savedValue = savedSpecs.find((s) => s.name === spec.key)?.value || "";
        const wrapper = document.createElement("div");
        wrapper.className = "space-y-2";

        const options = Array.isArray(spec.options) ? spec.options : [];
        const optionsHtml = options
            .map((opt) => `<option value="${escapeHtml(opt)}" ${opt === savedValue ? "selected" : ""}>${escapeHtml(opt)}</option>`)
            .join("");

        wrapper.innerHTML = `
            <label class="font-label-md text-label-md text-on-surface-variant">${escapeHtml(spec.label)}</label>
            <div class="relative">
                <select data-spec-key="${escapeHtml(spec.key)}"
                    class="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded appearance-none focus:border-primary focus:ring-1 focus:ring-primary outline-none">
                    <option value="">-- Pilih ${escapeHtml(spec.label)} --</option>
                    ${optionsHtml}
                </select>
                <span class="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
            </div>
        `;
        specsContainer.appendChild(wrapper);
    });
}

/** Ambil isian spesifikasi saat ini jadi array {name, value}. */
function collectDynamicSpecs() {
    return Array.from(specsContainer.querySelectorAll("[data-spec-key]"))
        .map((select) => ({ name: select.dataset.specKey, value: select.value }))
        .filter((spec) => spec.value);
}

document.getElementById("category").addEventListener("change", (e) => {
    renderDynamicSpecs(e.target.value);
});

function renderSlots() {
    const slot = (name) => document.querySelector(`[data-slot="${name}"]`);
    const set = (name, content, isImage = false) => {
        const el = slot(name); if (!el) return;
        el.innerHTML = content;
        if (isImage) el.classList.add("overflow-hidden"); else el.classList.remove("overflow-hidden");
    };
    set("video", media.video || media.videoUrl
        ? `<span class="material-symbols-outlined text-primary">videocam</span><span class="text-[10px] font-bold text-primary truncate max-w-full">${escapeHtml((media.video || {}).name || "Video dipilih")}</span><span class="text-[10px] text-error">Ganti</span>`
        : '<span class="material-symbols-outlined">video_library</span><span class="text-[10px] font-bold">VIDEO</span>');
    const imageMarkup = (file, url, label) => file || url
        ? `<img src="${file ? URL.createObjectURL(file) : escapeHtml(resolveUrl(url))}" class="w-full h-full object-cover" alt="${label}">`
        : `<span class="material-symbols-outlined">add</span><span class="text-[10px] font-bold text-center">${label}</span>`;
    set("thumbnail", imageMarkup(media.thumbnail, media.thumbnailUrl, "GAMBAR UTAMA"), Boolean(media.thumbnail || media.thumbnailUrl));
    set("gallery0", imageMarkup(media.gallery[0], media.galleryUrls[0], "GAMBAR 1"), Boolean(media.gallery[0] || media.galleryUrls[0]));
    set("gallery1", imageMarkup(media.gallery[1], media.galleryUrls[1], "GAMBAR 2"), Boolean(media.gallery[1] || media.galleryUrls[1]));
}

function placeFile(file, preferredSlot) {
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    const fail = (message) => { formError.textContent = message; formError.classList.remove("hidden"); };
    debugMedia("placeFile", { slot: preferredSlot || "(general)", file: file?.name, type: file?.type });

    // Explicit assignment: a selected slot may never write into another slot.
    if (preferredSlot === "video") {
        if (!isVideo) return fail("Slot video hanya menerima file video.");
        media.video = file;
        return;
    }
    if (preferredSlot === "thumbnail") {
        if (!isImage) return fail("Slot gambar hanya menerima file gambar.");
        media.thumbnail = file; media.thumbnailUrl = "";
        return;
    }
    if (preferredSlot === "gallery0") {
        if (!isImage) return fail("Slot gambar hanya menerima file gambar.");
        media.gallery[0] = file; media.galleryUrls[0] = null;
        return;
    }
    if (preferredSlot === "gallery1") {
        if (!isImage) return fail("Slot gambar hanya menerima file gambar.");
        media.gallery[1] = file; media.galleryUrls[1] = null;
        return;
    }

    // Drag-and-drop / general upload: video and images are handled separately.
    if (isVideo) {
        media.video = file;
        return;
    }
    if (!isImage) return;
    if (!media.thumbnail && !media.thumbnailUrl) {
        media.thumbnail = file; media.thumbnailUrl = "";
        return;
    }
    if (!media.gallery[0] && !media.galleryUrls[0]) {
        media.gallery[0] = file; media.galleryUrls[0] = null;
        return;
    }
    media.gallery[1] = file; media.galleryUrls[1] = null;
}

function useFiles(files, slot) {
    formError.textContent = "";
    formError.classList.add("hidden");
    const selected = Array.from(files);
    if (!selected.length) return;
    debugMedia("useFiles", { slot: slot || "(general)", files: selected.map((file) => file.name) });

    if (slot) {
        // Clicking a slot consumes one file and preserves its exact target.
        placeFile(selected[0], slot);
    } else {
        // General upload may fill video plus the three image slots.
        selected.slice(0, 4).forEach((file) => placeFile(file));
    }
    renderSlots();
}

const mediaInputController = createMediaInputController(mediaInput, (files) => {
    // The large drop zone is always a general upload; it has no slot target.
    debugMedia("mediaInputChanged", { slot: "(general)", files: Array.from(files).map((file) => file.name) });
    useFiles(files, "");
});

const slotInputControllers = {
    video: createSlotInputController(document.getElementById("videoSlotInput"), "video", handleSlotFile),
    thumbnail: createSlotInputController(document.getElementById("thumbnailSlotInput"), "thumbnail", handleSlotFile),
    gallery0: createSlotInputController(document.getElementById("gallery0SlotInput"), "gallery0", handleSlotFile),
    gallery1: createSlotInputController(document.getElementById("gallery1SlotInput"), "gallery1", handleSlotFile)
};

function handleSlotFile(file, slot) {
    debugMedia("slotInputChanged", { slot, files: [file.name] });
    useFiles([file], slot);
    if (!imageModal.classList.contains("hidden")) closeImagePreview();
}

function chooseMedia(slot) {
    debugMedia("chooseMedia", { slot: slot || "(general)" });
    if (slot && slotInputControllers[slot]) {
        slotInputControllers[slot].choose();
        return;
    }
    mediaInputController.choose("");
}

// Each interactive media area is independently owned by its own module.
bindDropZone(dropZone, {
    chooseGeneral: () => chooseMedia(""),
    onFilesDropped: (files) => {
        debugMedia("dropZoneFiles", { slot: "(general)", files: Array.from(files).map((file) => file.name) });
        useFiles(files, "");
    }
});

bindVideoSlot(document.querySelector('[data-slot="video"]'), {
    hasVideo: () => Boolean(media.video || media.videoUrl),
    openPreview: openVideoPreview,
    chooseVideo: () => chooseMedia("video")
});

const imageSlotHandlers = { hasImage, openPreview: openImagePreview, chooseImage: chooseMedia };
bindThumbnailSlot(document.querySelector('[data-slot="thumbnail"]'), imageSlotHandlers);
bindGallery0Slot(document.querySelector('[data-slot="gallery0"]'), imageSlotHandlers);
bindGallery1Slot(document.querySelector('[data-slot="gallery1"]'), imageSlotHandlers);

function openVideoPreview() {
    const source = media.video ? URL.createObjectURL(media.video) : media.videoUrl;
    if (!source) return;
    videoPreview.src = resolveUrl(source);
    videoModal.classList.remove("hidden");
    videoModal.classList.add("flex");
}

function closeVideoPreview() {
    videoPreview.pause();
    videoPreview.removeAttribute("src");
    videoPreview.load();
    videoModal.classList.add("hidden");
    videoModal.classList.remove("flex");
}

document.getElementById("closeVideoPreview").addEventListener("click", closeVideoPreview);
document.getElementById("replaceVideoBtn").addEventListener("click", () => {
    closeVideoPreview();
    chooseMedia("video");
});
videoModal.addEventListener("click", (event) => { if (event.target === videoModal) closeVideoPreview(); });

function imageSource(slot) {
    if (slot === "thumbnail") return media.thumbnail ? URL.createObjectURL(media.thumbnail) : resolveUrl(media.thumbnailUrl);
    const index = slot === "gallery1" ? 1 : 0;
    return media.gallery[index] ? URL.createObjectURL(media.gallery[index]) : resolveUrl(media.galleryUrls[index]);
}

function hasImage(slot) { return Boolean(imageSource(slot)); }

function openImagePreview(slot) {
    activeImageSlot = slot;
    debugMedia("imagePreviewOpened", { slot });
    const labels = { thumbnail: "Gambar Utama", gallery0: "Gambar 1", gallery1: "Gambar 2" };
    imagePreview.src = imageSource(slot);
    document.getElementById("imagePreviewTitle").textContent = `Preview ${labels[slot]}`;
    // A native label -> input link retains browser user activation and cannot
    // fall back to the general drop-zone input.
    const slotInputIds = {
        thumbnail: "thumbnailSlotInput",
        gallery0: "gallery0SlotInput",
        gallery1: "gallery1SlotInput"
    };
    const replaceButton = document.getElementById("replaceImageBtn");
    replaceButton.htmlFor = slotInputIds[slot];
    replaceButton.dataset.targetSlot = slot;
    imageModal.classList.remove("hidden");
    imageModal.classList.add("flex");
}

function closeImagePreview() {
    imagePreview.removeAttribute("src");
    imageModal.classList.add("hidden");
    imageModal.classList.remove("flex");
}

document.getElementById("closeImagePreview").addEventListener("click", closeImagePreview);
document.getElementById("replaceImageBtn").addEventListener("click", () => {
    debugMedia("replaceImageClicked", {
        targetSlot: document.getElementById("replaceImageBtn").dataset.targetSlot
    });
});
imageModal.addEventListener("click", (event) => { if (event.target === imageModal) closeImagePreview(); });

function number(name) { return Number(field(name)?.value) || 0; }
function buildData() {
    const data = new FormData();
    data.append("name", field("product_name").value.trim());
    ["category", "sellingPrice", "stock", "description", "length", "width", "height", "weight", "weightUnit"].forEach((key) => data.append(key, key === "description" || key === "category" || key === "weightUnit" ? field(key).value.trim() : number(key)));
    data.append("purchasePrice", 0);
    const offerPriceVal = Number(field("offerPrice")?.value) || 0;
    data.append("offerPrice", offerPriceVal);
    data.append("gallery", JSON.stringify(media.galleryUrls.filter(Boolean).map((imageUrl, sortOrder) => ({ imageUrl, sortOrder }))));
    data.append("specifications", JSON.stringify(collectDynamicSpecs()));
    if (media.video) data.append("video", media.video);
    else if (media.videoUrl) data.append("videoUrl", media.videoUrl);
    if (media.thumbnail) data.append("thumbnail", media.thumbnail);
    media.gallery.filter(Boolean).forEach((file) => data.append("gallery", file));
    return data;
}

async function loadEditProduct() {
    if (!editingId) return;
    document.title = "Edit Produk - WEB STORE ONLINE";
    document.getElementById("pageTitle").textContent = "Edit Produk";
    submitBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">save</span> Simpan Perubahan';
    const result = await ProductService.getById(editingId);
    const product = result.data;
    field("product_name").value = product.name || "";
    const productCategoryId = product.categoryId || product.category || "";
    await loadCategories(productCategoryId);
    renderDynamicSpecs(productCategoryId, product.specifications || []);
    field("sellingPrice").value = product.sellingPrice ?? 0;
    field("stock").value = product.stock ?? 0;
    const offerPrice = Number(product.offerPrice) || 0;
    if (offerPrice > 0) field("offerPrice").value = offerPrice;
    field("description").value = product.description || "";
    field("length").value = product.shipping?.length ?? 0;
    field("width").value = product.shipping?.width ?? 0;
    field("height").value = product.shipping?.height ?? 0;
    field("weight").value = product.shipping?.weight ?? 0;
    field("weightUnit").value = product.shipping?.weightUnit || "kg";
    media.thumbnailUrl = product.thumbnail || product.image || "";
    media.videoUrl = product.videoUrl || "";
    (product.gallery || []).slice(0, 2).forEach((item, index) => media.galleryUrls[index] = item.imageUrl || item);
    renderSlots();
}

document.getElementById("cancelBtn").addEventListener("click", () => window.location.href = window.PATH?.PRODUCT || "./manajemenproduk.html");
form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = field("product_name").value.trim();
    if (!name) { formError.textContent = "Nama produk wajib diisi."; formError.classList.remove("hidden"); return; }
    const offerPriceInput = Number(field("offerPrice")?.value) || 0;
    const sellingPriceInput = Number(field("sellingPrice")?.value) || 0;
    if (offerPriceInput > 0 && offerPriceInput >= sellingPriceInput) {
        formError.textContent = "Harga Diskon harus lebih kecil dari Harga Produk.";
        formError.classList.remove("hidden");
        field("offerPrice")?.focus();
        return;
    }
    formError.classList.add("hidden");
    const original = submitBtn.innerHTML; submitBtn.disabled = true; submitBtn.textContent = "Menyimpan...";
    try {
        await (editingId ? ProductService.update(editingId, buildData()) : ProductService.create(buildData()));
        window.location.href = window.PATH?.PRODUCT || "./manajemenproduk.html";
    } catch (error) { formError.textContent = error.message || "Gagal menyimpan produk."; formError.classList.remove("hidden"); submitBtn.disabled = false; submitBtn.innerHTML = original; }
});

await loadCategories();
if (editingId) { try { await loadEditProduct(); } catch (error) { formError.textContent = error.message || "Produk tidak ditemukan."; formError.classList.remove("hidden"); } } else renderSlots();
