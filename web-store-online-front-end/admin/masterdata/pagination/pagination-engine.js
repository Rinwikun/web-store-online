const ensureArray = (value) => {
    if (Array.isArray(value)) return value;
    if (value && Array.isArray(value.data)) return value.data;
    if (value && Array.isArray(value.items)) return value.items;
    return [];
};

export function paginateProducts(products, page, pageSize) {

    const list = ensureArray(products);
    const safePageSize = Math.max(1, Number(pageSize) || 20);
    const safePage = Math.max(1, Number(page) || 1);

    const totalItems = list.length;

    const totalPages = Math.max(
        1,
        Math.ceil(totalItems / safePageSize)
    );

    const currentPage = Math.min(
        Math.max(safePage, 1),
        totalPages
    );

    const startIndex =
        (currentPage - 1) * safePageSize;

    const endIndex =
        startIndex + safePageSize;

    return {

        items: list.slice(
            startIndex,
            endIndex
        ),

        totalItems,

        totalPages,

        currentPage,

        pageSize: safePageSize

    };

}
