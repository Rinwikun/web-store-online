export function createSlotInputController(input, slot, onFileSelected) {
    input.addEventListener("change", (event) => {
        const file = event.target.files?.[0];
        if (file) onFileSelected(file, slot);
        input.value = "";
    });

    return {
        choose() {
            input.value = "";
            input.click();
        }
    };
}
