const ensureArray = (value) => {
    if (Array.isArray(value)) return value;
    if (value && Array.isArray(value.data)) return value.data;
    if (value && Array.isArray(value.items)) return value.items;
    return [];
};

export function searchProducts(
    products,
    keyword
) {
    const list = ensureArray(products);

    const text =
        (keyword == null ? "" : String(keyword))
            .trim()
            .toLowerCase();

    if (!text) {

        return list;

    }

    return list.filter(product =>

        String(product.name || "")
            .toLowerCase()
            .includes(text)

        ||

        String(product.productId || product.id || product.internalId || "")
            .toLowerCase()
            .includes(text)

        ||

        String(product.sku || "")
            .toLowerCase()
            .includes(text)

        ||

        String(product.shortDescription || product.description || "")
            .toLowerCase()
            .includes(text)

    );

}
