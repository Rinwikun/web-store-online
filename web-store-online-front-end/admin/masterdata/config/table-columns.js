export const TABLE_COLUMNS = [
    { key: "image", label: "Gambar", toggleable: true },
    { key: "productName", label: "Nama Produk", toggleable: false },
    { key: "internalId", label: "ID Produk", toggleable: true },
    { key: "category", label: "Kategori", toggleable: true },
    { key: "purchasePrice", label: "Harga Pembelian", toggleable: true },
    { key: "sellingPrice", label: "Harga Jual", toggleable: true },
    { key: "offerPrice", label: "Harga Penawaran", toggleable: true },
    { key: "minimumOfferPrice", label: "Min. Penawaran", toggleable: true },
    { key: "stock", label: "Stok", toggleable: true },
    { key: "status", label: "Status", toggleable: true },
    { key: "actions", label: "Tindakan", toggleable: false }
];

export const COLUMN_STORAGE_KEY = "masterdata.visibleColumns";
