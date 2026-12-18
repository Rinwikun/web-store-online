/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/index.js
 * Description : Master Product Validator Facade
 * Architecture: Enterprise Validator Pattern
 * Sprint      : Sprint 22 - Task 22-07.1
 * ----------------------------------------------------------------------
 */

import ValidationPipeline from "./ValidationPipeline.js";
import IdentityValidator from "./IdentityValidator.js";
import PricingValidator from "./PricingValidator.js";
import InventoryValidator from "./InventoryValidator.js";
import DescriptionValidator from "./DescriptionValidator.js";
import ShippingValidator from "./ShippingValidator.js";
import MetadataValidator from "./MetadataValidator.js";
import SearchValidator from "./SearchValidator.js";
import SeoValidator from "./SeoValidator.js";

const MasterProductValidators = {

    Pipeline: ValidationPipeline,

    Identity: IdentityValidator,

    Pricing: PricingValidator,

    Inventory: InventoryValidator,

    Description: DescriptionValidator,

    Shipping: ShippingValidator,

    Metadata: MetadataValidator,

    Search: SearchValidator,

    Seo: SeoValidator,

    validateCompleteProduct(product) {
        return ValidationPipeline.validateCompleteProduct(product);
    },
};

Object.freeze(MasterProductValidators,);

export default MasterProductValidators;