/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/secretKey/ProductSecretKeyCompressor.js
 * Description : Compress Secret Key String
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-04.1
 * ----------------------------------------------------------------------
 */

const ProductSecretKeyCompressor = {

    /**
     * Compress repeated characters.
     *
     * Example:
     * WEYQQQ -> WEYQ^3
     *
     * @param {String} secretKey
     * @returns {String}
     */
    compress(secretKey = "") {

        if (!secretKey) {
            return "";
        }

        let result = "";
        let current = secretKey[0];
        let count = 1;

        for (let index = 1; index < secretKey.length; index++) {

            if (secretKey[index] === current) {

                count++;
                continue;

            }

            result += current;

            if (count > 1) {

                result += `^${count}`;

            }

            current = secretKey[index];
            count = 1;

        }

        result += current;

        if (count > 1) {

            result += `^${count}`;

        }

        return result;

    }

};

Object.freeze(ProductSecretKeyCompressor);

export default ProductSecretKeyCompressor;