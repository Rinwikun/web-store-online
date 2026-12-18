/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/product/ProductIdentityPipeline.js
 * Description : Product Identity Generator Pipeline
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-07.5
 * ----------------------------------------------------------------------
 */

import ProductIdGenerator from "./ProductIdGenerator.js";
import ProductSkuGenerator from "./ProductSkuGenerator.js";
import ProductSlugGenerator from "./ProductSlugGenerator.js";

import ProductSecretKeyGenerator
    from "../secretKey/ProductSecretKeyGenerator.js";

import ProductSecretKeyCompressor
    from "../secretKey/ProductSecretKeyCompressor.js";

const ProductIdentityPipeline = {

    /**
     * Generate all product identity fields.
     *
     * @param {Object} data
     * @returns {Object}
     */
    generate(data = {}) {

        data.productId =
            ProductIdGenerator.generate();

        data.sku =
            ProductSkuGenerator.generate();

        data.slug =
            ProductSlugGenerator.generate(
                data.productName
            );

        const secretKey =
            ProductSecretKeyGenerator.generate(
                data.sellingPrice
            );

        secretKey.encoded =
            ProductSecretKeyCompressor.compress(
                secretKey.encoded
            );

        data.secretKey = secretKey;

        return data;

    }

};

Object.freeze(ProductIdentityPipeline);

export default ProductIdentityPipeline;