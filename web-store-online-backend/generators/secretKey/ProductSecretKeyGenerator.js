/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/product/ProductSecretKeyGenerator.js
 * Description : Product Secret Key Translator
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-04
 * ----------------------------------------------------------------------
 */

import SecretKeyMap from "../../constants/product/SecretKeyMap.js";

const ProductSecretKeyGenerator = {

    /**
     * Translate numeric price into a Secret Key.
     *
     * Example:
     * 125000 -> UNJJTT
     *
     * @param {Number|String} value
     * @returns {String}
     */
    generate(value) {

        const encoded = String(value)
            .split("")
            .map((character) => SecretKeyMap[character] ?? character)
            .join("");

        return {
            encoded,
            algorithm: "WSO-V1",
            version: 1
        };

    }

};

Object.freeze(ProductSecretKeyGenerator);

export default ProductSecretKeyGenerator;