/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/secretKey/ProductSecretKeyDecoder.js
 * Description : Decode Secret Key back to numeric value
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-04.3
 * ----------------------------------------------------------------------
 */

import SecretKeyMap from "../../constants/product/SecretKeyMap.js";

const reverseMap = Object.entries(SecretKeyMap).reduce(
    (result, [number, character]) => {

        result[character] = number;

        return result;

    },
    {}
);

Object.freeze(reverseMap);

const ProductSecretKeyDecoder = {

    /**
     * Decode translated Secret Key into numeric string.
     *
     * Example:
     * WEYQQQ -> 125000
     *
     * @param {String} secretKey
     * @returns {String}
     */
    decode(secretKey = "") {

        return secretKey
            .split("")
            .map(character => reverseMap[character] ?? character)
            .join("");

    }

};

Object.freeze(ProductSecretKeyDecoder);

export default ProductSecretKeyDecoder;