/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/product/ProductIdGenerator.js
 * Description : Product ID Generator
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-01
 * ----------------------------------------------------------------------
 */

import { v4 as uuidv4 } from "uuid";

const PRODUCT_PREFIX = "PRD";

const ProductIdGenerator = {

    /**
     * Generate Product ID.
     *
     * Example:
     * PRD-7F2A91C4
     *
     * @returns {String}
     */
    generate() {

        const random = uuidv4()
            .replace(/-/g, "")
            .substring(0, 8)
            .toUpperCase();

        return `${PRODUCT_PREFIX}-${random}`;

    }

};

Object.freeze(ProductIdGenerator);

export default ProductIdGenerator;