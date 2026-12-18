/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/product/index.js
 * Description : Product Generator Facade
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-05
 * ----------------------------------------------------------------------
 */

import ProductIdGenerator from "./ProductIdGenerator.js";
import ProductSkuGenerator from "./ProductSkuGenerator.js";
import ProductSlugGenerator from "./ProductSlugGenerator.js";
import ProductIdentityPipeline from "./ProductIdentityPipeline.js";

const ProductGenerators = {

    ProductIdGenerator,

    ProductSkuGenerator,

    ProductSlugGenerator,

    ProductIdentityPipeline

};

Object.freeze(ProductGenerators);

export default ProductGenerators;