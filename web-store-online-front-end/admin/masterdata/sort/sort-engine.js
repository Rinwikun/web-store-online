const ensureArray = (value) => {
    if (Array.isArray(value)) return value;
    if (value && Array.isArray(value.data)) return value.data;
    if (value && Array.isArray(value.items)) return value.items;
    return [];
};

export function sortProducts(products, mode) {

    const list = ensureArray(products);
    const sorted = [...list];

    switch (mode) {

        case "nameAsc":

            sorted.sort((a, b) =>
                String(a.name || "").localeCompare(String(b.name || "")));

            break;

        case "nameDesc":

            sorted.sort((a, b) =>
                String(b.name || "").localeCompare(String(a.name || "")));

            break;

        case "purchaseAsc":

            sorted.sort((a, b) =>
                Number(a.purchasePrice || 0) - Number(b.purchasePrice || 0));

            break;

        case "purchaseDesc":

            sorted.sort((a, b) =>
                Number(b.purchasePrice || 0) - Number(a.purchasePrice || 0));

            break;

        case "sellingAsc":

            sorted.sort((a, b) =>
                Number(a.sellingPrice || 0) - Number(b.sellingPrice || 0));

            break;

        case "sellingDesc":

            sorted.sort((a, b) =>
                Number(b.sellingPrice || 0) - Number(a.sellingPrice || 0));

            break;

        case "stockAsc":

            sorted.sort((a, b) =>
                Number(a.stock || 0) - Number(b.stock || 0));

            break;

        case "stockDesc":

            sorted.sort((a, b) =>
                Number(b.stock || 0) - Number(a.stock || 0));

            break;

        case "newest":

            sorted.sort((a, b) =>
                new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

            break;

        case "oldest":

            sorted.sort((a, b) =>
                new Date(a.createdAt || 0) - new Date(b.createdAt || 0));

            break;

        default:

            break;

    }

    return sorted;

}
