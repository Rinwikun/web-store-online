const ensureArray = (value) => {
    if (Array.isArray(value)) return value;
    if (value && Array.isArray(value.data)) return value.data;
    if (value && Array.isArray(value.items)) return value.items;
    return [];
};

export function filterByCategory(
    products,
    categoryId
){
    const list = ensureArray(products);

    if(!categoryId || categoryId === "ALL" || categoryId === "all"){

        return list;

    }

    return list.filter(product =>
        String(product.category || product.categoryId || product.categoryCode || "")
            === String(categoryId)
        ||
        String(product.categoryId || product.category || "")
            === String(categoryId)
    );

}
