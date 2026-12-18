import { ProductService } from "../../services/product-service.js";
import { CategoryService } from "../../services/category-service.js";
import { showToast } from "../../utils/ui-helpers.js";
import { eventBus } from "../../core/event-bus.js";
import { EVENTS } from "../../core/events.js";
import { Debug } from "../../core/debug.js";

const FORM_ID = "addProductForm";
const MODAL_ID = "addProductModal";
const CATEGORY_SELECT_ID = "addProductCategory";
const ERROR_ID = "addProductFormError";
const TITLE_ID = "addProductModalTitle";

let editingProductId = null;
let existingThumbnail = "";

export function initializeCreateProduct() {
    const openBtn = document.getElementById("addNewProductBtn");
    const closeBtn = document.getElementById("closeAddProductModal");
    const cancelBtn = document.getElementById("cancelAddProductBtn");
    const overlay = document.getElementById(MODAL_ID);
    const form = document.getElementById(FORM_ID);

    if (!openBtn || !overlay || !form) {
        Debug.warning("Add Product modal elements missing");
        return;
    }

    openBtn.addEventListener("click", async () => {
        await populateCategories();
        setFormMode("create");
        openModal();
    });

    closeBtn?.addEventListener("click", closeModal);
    cancelBtn?.addEventListener("click", closeModal);

    overlay.addEventListener("click", (event) => {
        if (event.target === overlay) closeModal();
    });

    form.addEventListener("submit", handleSubmit);
    form.elements.thumbnail?.addEventListener("change", renderImagePreview);
}

export async function openEditProduct(productId) {
    const result = await ProductService.getById(productId);
    const product = result?.data;
    if (!product) {
        throw new Error("Produk tidak ditemukan.");
    }

    await populateCategories();
    fillForm(product);
    setFormMode("edit", product.productId || productId);
    openModal();
}

function setFormMode(mode, productId = null) {
    editingProductId = mode === "edit" ? productId : null;
    const title = document.getElementById(TITLE_ID);
    const submitBtn = document.getElementById("submitAddProductBtn");
    if (title) {
        title.textContent = mode === "edit" ? "Edit Product" : "Add New Product";
    }
    if (submitBtn) {
        submitBtn.textContent = mode === "edit" ? "Simpan Perubahan" : "Simpan Produk";
    }
}

function openModal() {
    const overlay = document.getElementById(MODAL_ID);
    overlay.classList.remove("hidden");
    overlay.classList.add("flex");
    document.body.classList.add("overflow-hidden");
    document.getElementById(FORM_ID)?.querySelector("[name='name']")?.focus();
}

function closeModal() {
    const overlay = document.getElementById(MODAL_ID);
    const form = document.getElementById(FORM_ID);
    overlay.classList.add("hidden");
    overlay.classList.remove("flex");
    document.body.classList.remove("overflow-hidden");
    form?.reset();
    editingProductId = null;
    existingThumbnail = "";
    renderImagePreview();
    setFormError("");
    setFormMode("create");
}

function fillForm(product) {
    const form = document.getElementById(FORM_ID);
    if (!form) return;
    form.elements.name.value = product.name || "";
    form.elements.category.value = product.category || product.categoryId || "";
    form.elements.purchasePrice.value = product.purchasePrice ?? 0;
    form.elements.sellingPrice.value = product.sellingPrice ?? 0;
    form.elements.offerPrice.value = product.offerPrice ?? 0;
    form.elements.minimumOfferPrice.value = product.minimumOfferPrice ?? 0;
    form.elements.stock.value = product.stock ?? 0;
    form.elements.minimumStock.value = product.minimumStock ?? 0;
    form.elements.description.value = product.description || "";
    existingThumbnail = product.thumbnail || product.image || "";
    renderImagePreview();
}

async function populateCategories() {
    const select = document.getElementById(CATEGORY_SELECT_ID);
    if (!select) return;

    const current = select.value;
    select.innerHTML = `<option value="">Tanpa kategori</option>`;

    try {
        const categories = await CategoryService.getAll();
        (Array.isArray(categories) ? categories : []).forEach((category) => {
            const option = document.createElement("option");
            option.value = category.categoryId || category.id || "";
            option.textContent = category.name;
            select.appendChild(option);
        });
        if (current) select.value = current;
    } catch (error) {
        Debug.error("Failed to load categories for product form", error);
    }
}

function readNumber(form, name) {
    const raw = form.elements[name]?.value;
    if (raw === "" || raw === undefined || raw === null) return 0;
    return Number(raw);
}

function buildPayload(form) {
    return {
        name: String(form.elements.name?.value || "").trim(),
        category: String(form.elements.category?.value || "").trim(),
        purchasePrice: readNumber(form, "purchasePrice"),
        sellingPrice: readNumber(form, "sellingPrice"),
        offerPrice: readNumber(form, "offerPrice"),
        minimumOfferPrice: readNumber(form, "minimumOfferPrice"),
        stock: readNumber(form, "stock"),
        minimumStock: readNumber(form, "minimumStock"),
        description: String(form.elements.description?.value || "").trim()
    };
}

function buildRequestData(form, payload) {
    const image = form.elements.thumbnail?.files?.[0];
    if (!image) return payload;
    const data = new FormData();
    Object.entries(payload).forEach(([key, value]) => data.append(key, value));
    data.append("thumbnail", image);
    return data;
}

function renderImagePreview() {
    const form = document.getElementById(FORM_ID);
    const preview = document.getElementById("masterProductImagePreview");
    if (!preview) return;
    const image = form?.elements.thumbnail?.files?.[0];
    const source = image ? URL.createObjectURL(image) : existingThumbnail;
    preview.innerHTML = source
        ? `<img src="${source}" alt="Preview gambar produk" class="w-full h-full object-cover">`
        : '<span class="material-symbols-outlined text-on-surface-variant">image</span>';
}

function validatePayload(payload) {
    const errors = [];

    if (!payload.name) errors.push("Nama produk wajib diisi.");
    if (payload.purchasePrice < 0) errors.push("Harga beli tidak boleh kurang dari 0.");
    if (payload.sellingPrice < payload.purchasePrice) {
        errors.push("Harga jual tidak boleh lebih kecil dari harga beli.");
    }
    if (payload.offerPrice < 0) errors.push("Harga penawaran tidak boleh kurang dari 0.");
    if (payload.offerPrice > payload.sellingPrice) {
        errors.push("Harga penawaran tidak boleh melebihi harga jual.");
    }
    if (payload.minimumOfferPrice < 0) errors.push("Harga minimum tidak boleh kurang dari 0.");
    if (payload.offerPrice > 0 && payload.minimumOfferPrice > payload.offerPrice) {
        errors.push("Harga minimum harus di bawah atau sama dengan harga penawaran.");
    }
    if (payload.stock < 0 || payload.minimumStock < 0) {
        errors.push("Stok tidak boleh kurang dari 0.");
    }

    return errors;
}

function setFormError(message) {
    const el = document.getElementById(ERROR_ID);
    if (!el) return;
    el.textContent = message;
    el.classList.toggle("hidden", !message);
}

function setSubmitting(isSubmitting) {
    const submitBtn = document.getElementById("submitAddProductBtn");
    if (!submitBtn) return;
    submitBtn.disabled = isSubmitting;
    if (isSubmitting) {
        submitBtn.textContent = "Menyimpan...";
        return;
    }
    submitBtn.textContent = editingProductId ? "Simpan Perubahan" : "Simpan Produk";
}

async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = buildPayload(form);
    const errors = validatePayload(payload);
    if (errors.length) {
        setFormError(errors[0]);
        return;
    }

    setFormError("");
    setSubmitting(true);

    try {
        if (editingProductId) {
            const result = await ProductService.update(editingProductId, buildRequestData(form, payload));
            showToast(result.message || "Produk berhasil diperbarui.", "success");
            eventBus.emit(EVENTS.PRODUCT_UPDATED, result.data);
        } else {
            const result = await ProductService.create(buildRequestData(form, payload));
            showToast(result.message || "Produk berhasil ditambahkan.", "success");
            eventBus.emit(EVENTS.PRODUCT_CREATED, result.data);
        }
        closeModal();
    } catch (error) {
        Debug.error("Save Product Failed", error);
        let errorMessage = error.message || "Gagal menyimpan produk.";
        
        // Handle specific 409 conflict error for duplicate barcode
        if (error.status === 409 || error.code === "DUPLICATE_KEY_ERROR" || error.code === "CONFLICT_ERROR") {
            if (error.payload?.message?.includes("barcode") || error.payload?.message?.toLowerCase().includes("duplicate")) {
                errorMessage = "Data with duplicate barcode already exists.";
            }
        }
        
        setFormError(errorMessage);
        showToast(errorMessage, "error");
    } finally {
        setSubmitting(false);
    }
}
