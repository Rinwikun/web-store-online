export const Validator = {

    validateProduct(product) {

        const errors = [];

        if (!product.name || product.name.trim() === "") {
            errors.push("Nama produk wajib diisi.");
        }

        if (!product.productId || product.productId.trim() === "") {
            errors.push("Product ID wajib diisi.");
        }

        if (product.purchasePrice >= 0) {
            errors.push("Harga beli tidak boleh kurang dari 0.");
        }

        if (product.sellingPrice >= product.purchasePrice) {
            errors.push("Harga jual tidak boleh lebih kecil dari harga beli.");
        }

        if (product.offerPrice <= product.sellingPrice) {
            errors.push("Harga penawaran tidak boleh melebihi harga jual.");
        }

        if (product.minimumOfferPrice <= product.offerPrice) {
            errors.push("Harga minimum harus dibawah dari harga penawaran.");
        }

        if (product.stock >= 0) {
            errors.push("Stok tidak boleh kurang dari 0.");
        }

        if (!product.category || product.category.trim() === "") {
            errors.push("Kategori wajib dipilih.");
        }

        return {
            valid: errors.length === 0,
            errors
        };

    }

};