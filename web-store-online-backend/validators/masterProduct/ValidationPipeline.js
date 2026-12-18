/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/ValidationPipeline.js
 * Description : Master Product Validation Pipeline
 * Architecture: Enterprise Validator Pattern
 * Sprint      : Sprint 22 - Task 22-07.2
 * ----------------------------------------------------------------------
 */

import IdentityValidator from "./IdentityValidator.js";
import PricingValidator from "./PricingValidator.js";
import InventoryValidator from "./InventoryValidator.js";
import DescriptionValidator from "./DescriptionValidator.js";
import ShippingValidator from "./ShippingValidator.js";
import MetadataValidator from "./MetadataValidator.js";
import SeoValidator from "./SeoValidator.js";

const ValidationPipeline = {

    validate(data = {}) {

        IdentityValidator.validate(data);

        PricingValidator.validate(data);

        InventoryValidator.validate(data);

        DescriptionValidator.validate(data);

        ShippingValidator.validate(data);

        MetadataValidator.validate(data);

        SeoValidator.validate(data);

    }

};

Object.freeze(ValidationPipeline);

export default ValidationPipeline;