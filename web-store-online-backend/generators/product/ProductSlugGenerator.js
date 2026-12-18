/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/product/ProductSlugGenerator.js
 * Description : Product Slug Generator
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-03
 * ----------------------------------------------------------------------
 */

import slugify from "slugify";

const ProductSlugGenerator = {

    /**
     * Generate SEO-friendly slug from product name.
     *
     * @param {String} productName
     * @returns {String}
     */
    generate(productName) {

        return slugify(productName ?? "", {
            lower: true,
            strict: true,
            trim: true
        });

    }

};

Object.freeze(ProductSlugGenerator);

export default ProductSlugGenerator;