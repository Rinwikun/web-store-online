/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/secretKey/ProductSecretKeyDecompressor.js
 * Description : Expand compressed Secret Key
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-04.2
 * ----------------------------------------------------------------------
 */

const ProductSecretKeyDecompressor = {

    /**
     * Expand compressed Secret Key.
     *
     * Example:
     * WEYQ^3 -> WEYQQQ
     *
     * @param {String} compressedSecretKey
     * @returns {String}
     */
    decompress(compressedSecretKey = "") {

        if (!compressedSecretKey) {
            return "";
        }

        return compressedSecretKey.replace(
            /([A-Z])\^(\d+)/g,
            (_, character, count) => character.repeat(Number(count))
        );

    }

};

Object.freeze(ProductSecretKeyDecompressor);

export default ProductSecretKeyDecompressor;