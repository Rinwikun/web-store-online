export function bindDropZone(dropZone, { chooseGeneral, onFilesDropped }) {
    dropZone.addEventListener("click", (event) => {
        // Abaikan klik dari tombol slot (#mediaSlots) ATAU dari label/input file itu sendiri.
        // Ini jaga-jaga: label[for="...SlotInput"] memicu klik sintetis pada input targetnya,
        // dan klik itu bisa nge-bubble sampai ke sini kalau strukturnya berubah lagi nanti.
        if (event.target.closest('#mediaSlots, label, input[type="file"]')) return;
        chooseGeneral();
    });

    ["dragenter", "dragover", "dragleave", "drop"].forEach((type) => {
        dropZone.addEventListener(type, (event) => {
            event.preventDefault();
            event.stopPropagation();
        });
    });
    ["dragenter", "dragover"].forEach((type) => {
        dropZone.addEventListener(type, () => dropZone.classList.add("bg-primary/5", "border-primary"));
    });
    ["dragleave", "drop"].forEach((type) => {
        dropZone.addEventListener(type, () => dropZone.classList.remove("bg-primary/5", "border-primary"));
    });
    dropZone.addEventListener("drop", (event) => onFilesDropped(event.dataTransfer.files));
}
