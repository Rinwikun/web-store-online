/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/product/ProductSkuGenerator.js
 * Description : Product SKU Generator
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-02
 * ----------------------------------------------------------------------
 */

import { v4 as uuidv4 } from "uuid";

const ProductSkuGenerator = {

    /**
     * Generate Product SKU.
     *
     * Example:
     * SKU-8F91A7C2
     *
     * @returns {String}
     */
    generate() {

        const random = uuidv4()
            .replace(/-/g, "")
            .substring(0, 8)
            .toUpperCase();

        return `SKU-${random}`;

    }

};

Object.freeze(ProductSkuGenerator);

export default ProductSkuGenerator;